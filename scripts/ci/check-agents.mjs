/**
 * Validates the .claude/agents/ definitions: required frontmatter, known fields,
 * legal model and effort values, and the comma-separated tools syntax.
 *
 *   node scripts/ci/check-agents.mjs
 *
 * A typo in a model name silently falls back to the parent model, which would
 * quietly undo the whole cost design — hence a checker rather than trust.
 */
import fs from 'node:fs'
import path from 'node:path'

const DIR = 'C:/Design-os/.claude/agents'
const MODELS = new Set(['haiku', 'sonnet', 'opus', 'fable', 'inherit'])
const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max'])
const KNOWN = new Set([
  'name', 'description', 'tools', 'disallowedTools', 'model', 'permissionMode',
  'maxTurns', 'skills', 'mcpServers', 'hooks', 'memory', 'background', 'effort',
  'isolation', 'color', 'initialPrompt',
])

let bad = 0
const rows = []
for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.md'))) {
  const full = path.join(DIR, file)
  const src = fs.readFileSync(full, 'utf8')
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (!m) {
    console.log(`FAIL ${file}: no frontmatter block`)
    bad++
    continue
  }
  const fm = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/)
    if (kv) fm[kv[1]] = kv[2].trim()
  }
  const problems = []
  if (!fm.name) problems.push('missing name')
  if (fm.name && fm.name !== path.basename(file, '.md')) problems.push(`name "${fm.name}" != filename`)
  if (fm.name && !/^[a-z][a-z0-9-]*$/.test(fm.name)) problems.push('name must be lowercase/hyphens')
  if (!fm.description) problems.push('missing description')
  if (!fm.model) problems.push('missing model')
  if (fm.model && !MODELS.has(fm.model)) problems.push(`unknown model "${fm.model}"`)
  if (fm.effort && !EFFORTS.has(fm.effort)) problems.push(`unknown effort "${fm.effort}"`)
  if (fm.tools && /[[\]]/.test(fm.tools)) problems.push('tools must be comma-separated, not a YAML array')
  if (fm.maxTurns && !/^\d+$/.test(fm.maxTurns)) problems.push('maxTurns must be an integer')
  for (const k of Object.keys(fm)) if (!KNOWN.has(k)) problems.push(`unknown field "${k}"`)
  if (src.slice(m[0].length).trim().length < 200) problems.push('body looks empty')

  if (problems.length) {
    bad++
    console.log(`FAIL ${file}: ${problems.join('; ')}`)
  }
  rows.push({
    file,
    model: fm.model,
    effort: fm.effort || '-',
    turns: fm.maxTurns || '-',
    tools: fm.tools || '(inherits all)',
    denied: fm.disallowedTools || '-',
  })
}

console.log('\n' + 'agent'.padEnd(18) + 'model'.padEnd(9) + 'effort'.padEnd(8) + 'turns'.padEnd(7) + 'denied')
for (const r of rows) {
  console.log(
    path.basename(r.file, '.md').padEnd(18) + r.model.padEnd(9) + r.effort.padEnd(8) + String(r.turns).padEnd(7) + r.denied,
  )
}
console.log(bad === 0 ? `\nall ${rows.length} agent definitions valid` : `\n${bad} INVALID`)
process.exit(bad ? 1 : 0)
