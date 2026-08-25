# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Refer to @agents.md for the Design OS product/domain conventions: the planning flow, the `product/` and `src/sections/`/`src/shell/` file structure, design requirements, and Tailwind rules. This file covers engineering-level details of the Design OS application itself that agents.md doesn't.

## Commands

- `npm run dev` — start the Vite dev server (port 3000)
- `npm run build` — type-check (`tsc -b`) then production build
- `npm run lint` — ESLint over the whole repo
- `npm run preview` — preview the production build

There is no test suite configured in this repo (no test script, no test framework installed).

## Architecture

### Two codebases in one repo

This repo is both the Design OS planning app *and* the storage location for whatever product someone is planning with it:

- **The Design OS app** — `src/components/`, `src/lib/`, `src/types/`. A Vite + React 19 + React Router v7 SPA using Tailwind v4 and shadcn/ui (`components.json`, style "new-york", components in `src/components/ui/`). Path alias `@/*` → `src/*`.
- **The planned product's content** — `product/` (markdown/JSON specs) and `src/sections/`, `src/shell/` (the actual screen-design components being designed). These are populated by the `.claude/commands/design-os/*` slash commands, not typically hand-authored.

### Content is loaded via `import.meta.glob`, not imports

Every loader in `src/lib/*-loader.ts` (`product-loader.ts`, `section-loader.ts`, `shell-loader.ts`, `design-system-loader.ts`, `data-shape-loader.ts`) uses Vite's `import.meta.glob` against fixed path patterns (e.g. `/product/sections/*/spec.md`, `/src/sections/*/*.tsx`) to discover content at build time — markdown/JSON eagerly, screen-design/shell components lazily. This means:
- New sections/shells/screen designs are picked up automatically by directory convention (`product/sections/[id]/`, `src/sections/[id]/`, `src/shell/[id]/`) — nothing needs to be registered elsewhere.
- IDs are derived from folder/file names, so renaming a folder changes the section/shell ID.
- A "shell" is not singular — Design OS supports multiple named shells (`src/shell/{shellId}/...`), and a section's `spec.md` picks which shell it renders inside via a `shell: <id>` field (or `shell: false` for standalone).

### Markdown parsing is regex-based, not a real parser

`product-loader.ts`, `section-loader.ts`, and `shell-loader.ts` all parse markdown with regexes anchored to specific `##` heading names (`## Description`, `## Problems & Solutions`, `## User Flows`, `## Overview`, `## Navigation Structure`, etc.). There's no markdown AST — if a generated `spec.md`/`product-overview.md`/shell `spec.md` doesn't use the exact expected headings, parsing silently returns `null` or empty arrays rather than erroring. When editing the slash commands that generate these files, keep the heading structure in sync with the corresponding `parse*` function.

Slugification (`slugify` in `product-loader.ts`, `slugifyShellId` in `section-loader.ts`) strips diacritics, converts `" & "` to `"-and-"`, and drops apostrophes before generating IDs — match this behavior if adding new ID-generation code.

### Routing and phase gating

`src/lib/router.tsx` defines the SPA routes (product overview, data shape, design, sections + screen designs, shell design, export). `PhaseNav.tsx` and `PhaseWarningBanner.tsx` independently derive "phase completion" (product/data-shape/design/sections/export) by checking for the *presence* of loaded content (e.g. `hasOverview && hasRoadmap`, `hasDesignSystem || hasShell`) — there's no stored progress state, completion is always recomputed from what files exist.

### Export

`/export-product` packages everything into `product-plan/` plus a `product-plan.zip` at the repo root. `ExportPage.tsx` checks for the zip via `import.meta.glob('/product-plan.zip', { query: '?url' })` and offers it for download; it also computes a separate "ready to export" checklist from the same phase-completion signals used by `PhaseNav`.

## Self-healing CI (`app/` only)

`app/` is covered by a CI pipeline that repairs its own failures; the root Design OS
project is not in CI at all. Full reference: `docs/self-healing-ci.md`.

- Stage order lives in `scripts/ci/stages.mjs` and nowhere else — the workflow YAML
  knows nothing about stages. Add a stage there, not in `.github/workflows/ci.yml`.
- `db:setup` must precede everything (Prisma generates its client to a custom path
  that `lib/db.ts` imports) and `typecheck` must follow `build` (`app/tsconfig.json`
  includes `.next/types/**`). Reordering them produces nonsense failures.
- The pipeline runs against `app/ci.db`, never `app/dev.db` — `prisma/seed.ts`
  truncates every table.
- `.claude/agents/ci-*.md` assign a model per role on purpose (haiku for log triage
  and lint, sonnet for types/build/review, opus only for escalation). A typo in a
  `model:` value silently falls back to the parent model and quietly undoes that;
  run `node scripts/ci/check-agents.mjs` after editing one.
- `scripts/ci/hooks/block-protected.mjs` blocks the agents from editing `.github/`,
  `.claude/`, `scripts/ci/`, lockfiles and migrations. It is inert unless `CI_HEAL=1`,
  so it never interferes with interactive work. Re-run
  `node scripts/ci/hooks/block-protected.test.mjs` after changing it.
