/**
 * Single source of truth for the app/ CI pipeline.
 *
 * Both the local runner and the GitHub Actions workflow read this table, so the
 * YAML never has to know what a stage is — it just calls run-pipeline.mjs.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const APP_DIR = path.join(REPO_ROOT, 'app')
export const ARTIFACT_DIR = path.join(REPO_ROOT, '.ci-artifacts')

/**
 * The pipeline always runs against a dedicated database, never app/dev.db.
 * prisma/seed.ts opens with deleteMany() on every table, so pointing the
 * pipeline at dev.db would wipe the developer's seeded local data.
 */
export const CI_DATABASE_URL = 'file:./ci.db'
export const CI_DB_FILE = path.join(APP_DIR, 'ci.db')

export const SMOKE_PORT = 3100

/**
 * category is what ci-triage is expected to return for a failure in this stage,
 * and what the orchestrator routes on. healable:false means a fix belongs to a
 * human — the agents must not rewrite lockfiles or migrations to get green.
 */
export const STAGES = [
  {
    id: 'install',
    title: 'Install dependencies',
    cmd: 'npm ci',
    category: 'deps',
    healable: false,
    timeoutMs: 10 * 60_000,
  },
  {
    id: 'db:setup',
    title: 'Generate Prisma client and apply migrations',
    cmd: 'npm run db:setup',
    category: 'build',
    healable: true,
    timeoutMs: 5 * 60_000,
    // lib/db.ts imports @/generated/prisma/client, which only exists after this.
    fresh: true,
  },
  {
    id: 'db:seed',
    title: 'Seed the CI database',
    cmd: 'npm run db:seed',
    category: 'build',
    healable: true,
    timeoutMs: 5 * 60_000,
  },
  {
    id: 'build',
    title: 'Build the Next.js app',
    cmd: 'npm run build',
    category: 'build',
    healable: true,
    timeoutMs: 15 * 60_000,
  },
  {
    id: 'typecheck',
    title: 'Type-check',
    // Must run after build: tsconfig.json includes .next/types/**/*.ts, which
    // does not exist until next build has produced it.
    cmd: 'npm run typecheck',
    category: 'typecheck',
    healable: true,
    timeoutMs: 5 * 60_000,
  },
  {
    id: 'lint',
    title: 'Lint',
    cmd: 'npm run lint',
    category: 'lint',
    healable: true,
    timeoutMs: 5 * 60_000,
  },
  {
    id: 'smoke',
    title: 'Boot the app and probe its routes',
    cmd: `node ${JSON.stringify(path.join(REPO_ROOT, 'scripts', 'ci', 'smoke.mjs'))}`,
    category: 'smoke',
    healable: true,
    timeoutMs: 5 * 60_000,
  },
]

export function findStage(id) {
  return STAGES.find((s) => s.id === id)
}

/** Environment every stage runs with. Set explicitly so .env cannot redirect CI at dev.db. */
export function stageEnv(extra = {}) {
  return {
    ...process.env,
    CI: '1',
    DATABASE_URL: CI_DATABASE_URL,
    NEXT_PUBLIC_APP_URL: `http://localhost:${SMOKE_PORT}`,
    AUTH_SECRET: process.env.AUTH_SECRET || 'ci-only-not-a-real-secret-000000000000000=',
    NEXT_TELEMETRY_DISABLED: '1',
    ...extra,
  }
}
