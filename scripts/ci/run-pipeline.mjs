/**
 * Runs the app/ pipeline stage by stage and, on the first failure, writes the
 * single contract the agent team consumes: .ci-artifacts/failure.json
 *
 *   node scripts/ci/run-pipeline.mjs                 # full pipeline
 *   node scripts/ci/run-pipeline.mjs --only=lint     # one stage (used to verify a fix)
 *   node scripts/ci/run-pipeline.mjs --from=build    # resume from a stage
 *   node scripts/ci/run-pipeline.mjs --skip-install  # local runs, deps already there
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { execFileSync } from 'node:child_process'
import { APP_DIR, ARTIFACT_DIR, CI_DB_FILE, STAGES, findStage, stageEnv } from './stages.mjs'

const ANSI = /\u001B\[[0-9;]*[A-Za-z]/g
const LOG_TAIL_LINES = 160
const LOG_TAIL_CHARS = 16_000

function arg(name) {
  const hit = process.argv.slice(2).find((a) => a === `--${name}` || a.startsWith(`--${name}=`))
  if (!hit) return undefined
  return hit.includes('=') ? hit.split('=').slice(1).join('=') : true
}

function selectStages() {
  const only = arg('only')
  if (typeof only === 'string') {
    const ids = only.split(',').map((s) => s.trim()).filter(Boolean)
    const picked = ids.map((id) => {
      const s = findStage(id)
      if (!s) {
        console.error(`Unknown stage "${id}". Known: ${STAGES.map((x) => x.id).join(', ')}`)
        process.exit(64)
      }
      return s
    })
    return picked
  }
  let list = STAGES
  const from = arg('from')
  if (typeof from === 'string') {
    const i = list.findIndex((s) => s.id === from)
    if (i < 0) {
      console.error(`Unknown stage "${from}".`)
      process.exit(64)
    }
    list = list.slice(i)
  }
  if (arg('skip-install')) list = list.filter((s) => s.id !== 'install')
  return list
}

function gitInfo() {
  const run = (args, fallback) => {
    try {
      return execFileSync('git', args, { cwd: APP_DIR, encoding: 'utf8' }).trim()
    } catch {
      return fallback
    }
  }
  // ci-guard audits `git diff`. If app/ is not tracked yet, that diff is empty
  // and the audit would silently pass on anything — so the contract says so out
  // loud and the guard falls back to scanning the touched files directly.
  const tracked = run(['ls-files', '--', '.'], '').trim().length > 0

  return {
    appTracked: tracked,
    headSha: run(['rev-parse', 'HEAD'], 'unknown'),
    branch: run(['rev-parse', '--abbrev-ref', 'HEAD'], 'unknown'),
    // AGENTS.md is rewritten by `next dev`, so it is noise in every diff here.
    changedFiles: run(['status', '--porcelain', '--', '.'], '')
      .split('\n')
      .map((l) => l.slice(3).trim())
      .filter((f) => f && !f.endsWith('AGENTS.md')),
  }
}

function tailOf(text) {
  const clean = text.replace(ANSI, '')
  const lines = clean.split('\n')
  let tail = lines.slice(-LOG_TAIL_LINES).join('\n')
  if (tail.length > LOG_TAIL_CHARS) tail = tail.slice(-LOG_TAIL_CHARS)
  return tail.trim()
}

function runStage(stage) {
  return new Promise((resolve) => {
    const started = Date.now()
    process.stdout.write(`\n=== [${stage.id}] ${stage.title}\n    $ ${stage.cmd}\n`)

    if (stage.fresh && fs.existsSync(CI_DB_FILE)) fs.rmSync(CI_DB_FILE, { force: true })

    const child = spawn(stage.cmd, {
      cwd: APP_DIR,
      env: stageEnv(),
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    let buf = ''
    const capture = (chunk) => {
      const s = chunk.toString()
      buf += s
      process.stdout.write(s)
    }
    child.stdout.on('data', capture)
    child.stderr.on('data', capture)

    const timer = setTimeout(() => {
      buf += `\n[run-pipeline] stage timed out after ${stage.timeoutMs}ms\n`
      child.kill('SIGKILL')
    }, stage.timeoutMs)

    child.on('close', (code) => {
      clearTimeout(timer)
      const logPath = path.join(ARTIFACT_DIR, `${stage.id.replace(/[:]/g, '-')}.log`)
      fs.writeFileSync(logPath, buf)
      resolve({ code: code ?? 1, logPath, buf, durationMs: Date.now() - started })
    })
  })
}

async function main() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true })
  const failurePath = path.join(ARTIFACT_DIR, 'failure.json')
  fs.rmSync(failurePath, { force: true })

  const stages = selectStages()
  const summary = []

  for (const stage of stages) {
    const { code, logPath, buf, durationMs } = await runStage(stage)
    summary.push({ stage: stage.id, exitCode: code, durationMs })

    if (code !== 0) {
      const failure = {
        stage: stage.id,
        title: stage.title,
        cmd: stage.cmd,
        category: stage.category,
        healable: stage.healable,
        exitCode: code,
        workspace: 'app',
        logPath: path.relative(process.cwd(), logPath).split(path.sep).join('/'),
        logTail: tailOf(buf),
        durationMs,
        ...gitInfo(),
      }
      fs.writeFileSync(failurePath, JSON.stringify(failure, null, 2) + '\n')
      console.error(`\n=== FAILED at [${stage.id}] (exit ${code})`)
      console.error(`=== contract written to ${failurePath}`)
      process.exit(code)
    }

    console.log(`--- [${stage.id}] ok in ${(durationMs / 1000).toFixed(1)}s`)
  }

  fs.writeFileSync(
    path.join(ARTIFACT_DIR, 'summary.json'),
    JSON.stringify({ ok: true, stages: summary }, null, 2) + '\n',
  )
  console.log(`\n=== all ${stages.length} stage(s) green`)
}

main()
