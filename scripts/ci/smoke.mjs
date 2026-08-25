/**
 * Boots the built app and probes real routes.
 *
 * This is the only stage that catches runtime breakage: `next build` can be
 * perfectly green while the app 500s on boot (a bad Prisma client, a missing
 * env var, a server/client boundary violation that only trips at request time).
 */
import { spawn, execFileSync } from 'node:child_process'
import path from 'node:path'
import { APP_DIR, SMOKE_PORT, stageEnv } from './stages.mjs'

const NEXT_BIN = path.join(APP_DIR, 'node_modules', 'next', 'dist', 'bin', 'next')
const BOOT_TIMEOUT_MS = 90_000
const PROBE_TIMEOUT_MS = 15_000

/** Routes that must answer without a server error. 401/403/redirects are fine — auth is expected. */
const ROUTES = [
  { path: '/', accept: (s) => s < 500 },
  { path: '/login', accept: (s) => s === 200 },
  { path: '/panel/dashboard', accept: (s) => s < 500 },
  { path: '/admin', accept: (s) => s < 500 },
]

function killTree(pid) {
  if (!pid) return
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      process.kill(-pid, 'SIGKILL')
    }
  } catch {
    /* already gone */
  }
}

async function probe(route) {
  const url = `http://127.0.0.1:${SMOKE_PORT}${route.path}`
  const ctl = AbortSignal.timeout(PROBE_TIMEOUT_MS)
  const res = await fetch(url, { signal: ctl, redirect: 'manual' })
  const ok = route.accept(res.status)
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${res.status} ${route.path}`)
  if (!ok) {
    const body = await res.text().catch(() => '')
    throw new Error(
      `${route.path} responded ${res.status}\n${body.replace(/<[^>]+>/g, ' ').slice(0, 1200)}`,
    )
  }
}

async function waitForBoot(child) {
  const deadline = Date.now() + BOOT_TIMEOUT_MS
  let lastErr
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`server exited with code ${child.exitCode} before answering`)
    }
    try {
      await fetch(`http://127.0.0.1:${SMOKE_PORT}/login`, {
        signal: AbortSignal.timeout(3000),
        redirect: 'manual',
      })
      return
    } catch (e) {
      lastErr = e
      await new Promise((r) => setTimeout(r, 700))
    }
  }
  throw new Error(`server did not accept connections within ${BOOT_TIMEOUT_MS}ms (${lastErr})`)
}

async function main() {
  console.log(`starting: next start -p ${SMOKE_PORT}`)
  const child = spawn(process.execPath, [NEXT_BIN, 'start', '-p', String(SMOKE_PORT)], {
    cwd: APP_DIR,
    env: stageEnv(),
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  })

  const serverLog = []
  const keep = (c) => {
    const s = c.toString()
    serverLog.push(s)
    if (serverLog.length > 200) serverLog.shift()
    process.stdout.write(`  [server] ${s}`)
  }
  child.stdout.on('data', keep)
  child.stderr.on('data', keep)

  let failure
  try {
    await waitForBoot(child)
    console.log('server is up, probing routes:')
    for (const route of ROUTES) await probe(route)
    console.log('all routes answered')
  } catch (e) {
    failure = e
  } finally {
    killTree(child.pid)
  }

  if (failure) {
    console.error(`\nsmoke failed: ${failure.message}`)
    console.error('\n--- last server output ---')
    console.error(serverLog.join('').split('\n').slice(-40).join('\n'))
    process.exit(1)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
