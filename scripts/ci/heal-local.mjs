/**
 * Local entry point for the self-healing loop.
 *
 * Runs the pipeline; if a stage fails, hands .ci-artifacts/failure.json to the
 * agent team via `claude -p /ci-heal`, then re-runs to confirm. This exists so
 * the whole agent team can be exercised on a laptop, without a git remote and
 * without waiting on GitHub Actions.
 *
 *   node scripts/ci/heal-local.mjs
 *   node scripts/ci/heal-local.mjs --skip-install
 *   node scripts/ci/heal-local.mjs --dry     # show what would be sent, don't call claude
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { ARTIFACT_DIR, REPO_ROOT } from './stages.mjs'

const argv = process.argv.slice(2)
const has = (f) => argv.includes(`--${f}`)
const passthrough = argv.filter((a) => a === '--skip-install' || a.startsWith('--from='))

const FAILURE = path.join(ARTIFACT_DIR, 'failure.json')
const ORCHESTRATOR = path.join(REPO_ROOT, '.claude', 'commands', 'ci-heal.md')

/**
 * The driver session is deliberately the cheapest model available: it only
 * reads a JSON file, routes to a subagent, and re-runs a shell command. Each
 * subagent raises its own model in its frontmatter, and that override wins
 * over this flag.
 */
/**
 * The healing loop is unattended by definition, so there is no one to answer a
 * permission prompt. The real boundary is the PreToolUse guard armed by CI_HEAL
 * below — it blocks edits outside app/, the protected paths, and every git write
 * regardless of permission mode. Override with CI_HEAL_PERMISSION_MODE if you
 * would rather approve each call by hand.
 */
const PERMISSION_MODE = process.env.CI_HEAL_PERMISSION_MODE || 'bypassPermissions'

const CLAUDE_ARGS = [
  '--model', 'haiku',
  '--max-turns', '30',
  '--max-budget-usd', '2.00',
  '--permission-mode', PERMISSION_MODE,
  // Moves cwd, env info and git status out of the system prompt and into the
  // first user message. Those change between runs — this repository's git
  // status is dozens of lines of untracked files — and anything volatile in
  // the system prompt invalidates the cached prefix behind it. Free to set:
  // the same information is still passed, just after the stable part.
  '--exclude-dynamic-system-prompt-sections',
]

/**
 * Prompt caching is on by default and needs no flag; what follows only chooses
 * the TTL, and the asymmetry is deliberate.
 *
 * The driver sits idle for the entire time a subagent works and for every
 * re-run of run-pipeline.mjs — regularly more than five minutes — so on the
 * 5m default its prefix expires and is re-written on each turn. 1h keeps it
 * warm. Subagents run their turns back-to-back, with `npm ci` or `next build`
 * as the longest pause inside one, so a longer TTL there would add no hits
 * while billing every write at the higher 1-hour rate.
 *
 * Both are set explicitly, and only for this child process: a local session
 * runs on a subscription, where the main conversation already defaults to 1h,
 * and these values must not leak into interactive work.
 */
const CACHE_ENV = {
  CLAUDE_CODE_PROMPT_CACHE_TTL: process.env.CLAUDE_CODE_PROMPT_CACHE_TTL || '1h',
  CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL: process.env.CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL || '5m',
}

function runPipeline(label) {
  console.log(`\n########## pipeline: ${label} ##########`)
  const r = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'ci', 'run-pipeline.mjs'), ...passthrough], {
    cwd: REPO_ROOT,
    stdio: 'inherit',
  })
  return r.status ?? 1
}

function main() {
  let status = runPipeline('initial')
  if (status === 0) {
    console.log('\nPipeline is green — nothing to heal.')
    return process.exit(0)
  }

  if (!fs.existsSync(FAILURE)) {
    console.error('\nPipeline failed but no failure.json was written — cannot dispatch the agents.')
    return process.exit(1)
  }

  const failure = JSON.parse(fs.readFileSync(FAILURE, 'utf8'))
  console.log(`\n########## dispatching agent team ##########`)
  console.log(`stage:    ${failure.stage}`)
  console.log(`category: ${failure.category}`)
  console.log(`healable: ${failure.healable}`)

  if (failure.appTracked === false) {
    console.log(
      `\nNOTE: app/ is not tracked by git, so \`git diff\` is empty and ci-guard\n` +
        `      falls back to scanning files directly. That audit is narrower than a\n` +
        `      diff review — read the changes yourself before keeping them.\n` +
        `      Committing app/ restores the full audit.`,
    )
  }

  if (!failure.healable) {
    console.error(
      `\nStage "${failure.stage}" is marked healable:false — it touches lockfiles or migrations,\n` +
        `which the agents are not allowed to rewrite. Fix it by hand.`,
    )
    return process.exit(status)
  }

  if (has('dry')) {
    console.log('\n--dry: would pipe .claude/commands/ci-heal.md into:\n  claude -p ' + CLAUDE_ARGS.join(' '))
    return process.exit(status)
  }

  // The orchestrator instructions are piped in as the prompt rather than invoked
  // as `-p /ci-heal`. A slash command is dispatched by the model, and the model
  // can decline: one real run answered "did you mean to run the CI healing
  // workflow? What would you like me to do?", changed nothing, and exited 0 — so
  // the pipeline reported "still red" with no sign that no repair had even been
  // attempted. Passing the text leaves nothing to decide.
  const prompt = [
    'Follow the instructions below exactly, to completion.',
    'You are running unattended: there is no interactive user, so never ask a',
    'question or request confirmation — act, and report at the end.',
    '',
    fs.readFileSync(ORCHESTRATOR, 'utf8'),
  ].join('\n')

  // Captured rather than inherited: with stdio:'inherit' behind shell:true the
  // orchestrator's output disappears whenever this script's own stdout is
  // redirected to a file — exactly when it is needed. A run nobody can read
  // afterwards cannot be diagnosed.
  const claude = spawnSync('claude', ['-p', ...CLAUDE_ARGS], {
    cwd: REPO_ROOT,
    input: prompt,
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    // Arms the PreToolUse guard. Without it the hook is inert, so the agents
    // would run unguarded — see scripts/ci/hooks/block-protected.mjs.
    env: { ...process.env, ...CACHE_ENV, CI_HEAL: '1' },
  })

  const transcript = `${claude.stdout || ''}${claude.stderr || ''}`
  process.stdout.write(transcript)
  try {
    fs.mkdirSync(ARTIFACT_DIR, { recursive: true })
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'heal.log'), transcript, 'utf8')
    console.log('\n--- orchestrator transcript saved to .ci-artifacts/heal.log ---')
  } catch (err) {
    console.error(`could not save the transcript: ${err.message}`)
  }

  if (claude.status !== 0) {
    console.error(`\nclaude exited with ${claude.status} — see output above.`)
  }

  status = runPipeline('after heal')
  if (status === 0) {
    console.log('\nHealed. Review the diff before committing:  git diff')
  } else {
    console.error('\nStill red after the heal attempt. See .ci-artifacts/failure.json')
  }
  process.exit(status)
}

main()
