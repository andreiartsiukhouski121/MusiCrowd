/**
 * PreToolUse guard for the self-healing agents.
 *
 * This is the hard boundary, not a suggestion: it runs regardless of permission
 * mode, which is what makes it safe to run the healing loop unattended in CI.
 * Exit code 2 blocks the tool call and returns the message on stderr to Claude.
 *
 * Rule of thumb encoded here: an agent may fix application code, and nothing
 * else. It may not edit the gate that judges it, the definitions that constrain
 * it, the lockfile, the migrations, or touch git.
 */
import path from 'node:path'

/**
 * The guard binds the healing agents only.
 *
 * This hook is registered project-wide, so without this gate it would also block
 * the human who owns the repository from editing their own workflows, and would
 * cost a subprocess spawn on every tool call. `heal-local.mjs` and the self-heal
 * workflow both set CI_HEAL=1; interactive sessions do not.
 */
if (process.env.CI_HEAL !== '1') process.exit(0)

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..', '..')

/** Editing is allowed only inside these prefixes. */
const WRITABLE_PREFIXES = ['app/']

/** ...except these, which are off limits even inside app/. */
const PROTECTED_PATTERNS = [
  { re: /^app\/package-lock\.json$/, why: 'the lockfile is not an application bug — a dependency problem belongs to a human' },
  { re: /^app\/prisma\/migrations\//, why: 'applied migrations are history; rewriting them corrupts existing databases' },
  { re: /(^|\/)\.env($|\.)/, why: 'env files hold secrets and are never part of a fix' },
  { re: /^app\/generated\//, why: 'this is generated output — fix the schema, then re-run prisma generate' },
  { re: /^app\/\.next\//, why: 'this is build output, not source' },
]

/** Never editable, wherever they live. */
const ALWAYS_PROTECTED = [
  { re: /^\.github\//, why: 'an agent must not rewrite the CI gate that judges its own work' },
  { re: /^\.claude\/agents\//, why: 'an agent must not rewrite the definitions that constrain it' },
  { re: /^\.claude\/settings(\.local)?\.json$/, why: 'an agent must not weaken its own guardrails' },
  { re: /^\.claude\/commands\/ci-heal\.md$/, why: 'an agent must not rewrite the orchestrator driving it' },
  { re: /^scripts\/ci\//, why: 'an agent must not edit the pipeline that decides whether it succeeded' },
]

/** Shell commands that are never the agent's job. */
const BANNED_COMMANDS = [
  { re: /\bgit\s+(push|commit|tag|reset\s+--hard|checkout\s+-b|rebase|merge)\b/, why: 'git is handled deterministically by the workflow, not by the agent' },
  { re: /\bgit\s+config\b/, why: 'agents do not reconfigure git' },
  { re: /\brm\s+-rf?\s+[\/~]|\brm\s+-rf\s+\*/, why: 'refusing a broad recursive delete' },
  { re: /\bnpm\s+(publish|login|token)\b/, why: 'publishing is not part of healing a build' },
  { re: /\bnpm\s+(i|install|uninstall|update)\b(?!.*--dry-run)/, why: 'changing dependencies is a human decision — it rewrites the lockfile' },
  { re: /\bcurl\b.*\|\s*(sh|bash)/, why: 'refusing to pipe a remote script into a shell' },
]

function toRepoRelative(p) {
  if (!p) return null
  const abs = path.isAbsolute(p) ? p : path.resolve(REPO_ROOT, p)
  const rel = path.relative(REPO_ROOT, abs)
  return rel.split(path.sep).join('/')
}

function deny(message) {
  process.stderr.write(`[block-protected] BLOCKED: ${message}\n`)
  process.exit(2)
}

function checkPath(rel, toolName) {
  if (rel === null) return
  if (rel.startsWith('../')) {
    deny(`${toolName} targets ${rel}, which is outside the repository. Fixes stay inside app/.`)
  }
  for (const rule of ALWAYS_PROTECTED) {
    if (rule.re.test(rel)) deny(`${rel} is protected — ${rule.why}.`)
  }
  for (const rule of PROTECTED_PATTERNS) {
    if (rule.re.test(rel)) deny(`${rel} is protected — ${rule.why}.`)
  }
  if (!WRITABLE_PREFIXES.some((prefix) => rel.startsWith(prefix))) {
    deny(
      `${rel} is outside app/. This pipeline only heals the app/ workspace; ` +
        `if the real fix lives elsewhere, stop and report it instead of editing.`,
    )
  }
}

let raw = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (c) => (raw += c))
process.stdin.on('end', () => {
  let payload
  try {
    payload = JSON.parse(raw || '{}')
  } catch {
    // Fail open on an unreadable payload: a broken guard must not brick the
    // session. Say so on stderr so it is visible rather than silent.
    process.stderr.write(String.raw`[block-protected] could not parse hook payload — not blocking`+String.fromCharCode(10))
    process.exit(0)
  }

  const tool = payload.tool_name || payload.toolName || ''
  const input = payload.tool_input || payload.toolInput || {}

  if (/^(Edit|Write|NotebookEdit|MultiEdit)$/.test(tool)) {
    checkPath(toRepoRelative(input.file_path || input.filePath || input.notebook_path), tool)
  }

  if (tool === 'Bash') {
    const cmd = String(input.command || '')
    for (const rule of BANNED_COMMANDS) {
      if (rule.re.test(cmd)) deny(`this command is not allowed — ${rule.why}.\n  ${cmd}`)
    }
  }

  process.exit(0)
})
