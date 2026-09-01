# Self-healing CI for `app/`

A CI pipeline that, when it goes red, dispatches a team of Claude Code agents to
diagnose and repair the failure, audits the resulting diff, and opens a pull request
with it. Everything in this document covers the `app/` workspace only — the root
Design OS (Vite) project is deliberately outside the pipeline.

## The loop

```
push ──▶ CI (ci.yml) ──green──▶ Deploy (deploy.yml) ──▶ build artifact
            │
            └─red──▶ failure.json ──▶ Self-Heal (self-heal.yml)
                                          │
                                          ├─ ci-triage      classify the log
                                          ├─ one fixer      make the smallest correct edit
                                          ├─ re-run stage   exit code decides, not the agent
                                          ├─ ci-guard       reject suppression, or approve
                                          ├─ ci-pr-author   write commit + PR text
                                          └─ shell step     branch, commit, push, open PR
```

Three properties hold this together:

1. **The gate contains no AI.** `ci.yml` only decides red or green. If the agents
   misbehave, the gate still tells the truth.
2. **Verification is a shell command, never a conversation.** An agent claiming a fix
   works is a claim; `node scripts/ci/run-pipeline.mjs --only=<stage>` returning 0 is
   evidence. The orchestrator only accepts the second.
3. **Git is never handed to the model.** Agents edit files under `app/`. The branch,
   commit, push and PR are plain shell in `self-heal.yml`.
4. **The entry point is instructions, not a slash command.** Both `heal-local.mjs`
   and `self-heal.yml` hand the orchestrator its instructions explicitly instead of
   sending `/ci-heal`. A slash command is dispatched by the model, and the model can
   decline — one real run answered *"did you mean to run the CI healing workflow?
   What would you like me to do?"*, changed nothing, and exited 0. The pipeline then
   reported "still red", which is true but badly misleading: no repair had been
   attempted at all. Anything the loop depends on must not be left to the model's
   discretion.

## Files

| Path | What it is |
|---|---|
| `scripts/ci/stages.mjs` | The stage table — the single source of truth. The YAML knows nothing about stages |
| `scripts/ci/run-pipeline.mjs` | Runs stages, writes `.ci-artifacts/failure.json` on the first failure |
| `scripts/ci/smoke.mjs` | Boots the built app and probes real routes |
| `scripts/ci/heal-local.mjs` | Runs the whole loop on your machine, no GitHub needed |
| `scripts/ci/hooks/block-protected.mjs` | The PreToolUse guard — the hard boundary |
| `scripts/ci/hooks/block-protected.test.mjs` | Regression test for the guard |
| `scripts/ci/check-agents.mjs` | Validates agent frontmatter |
| `.claude/agents/ci-*.md` | The seven agents |
| `.claude/commands/ci-heal.md` | The orchestrator |
| `.github/workflows/{ci,self-heal,deploy}.yml` | The three workflows |

Every `actions/upload-artifact` step in these workflows sets
`include-hidden-files: true`, and that is not decoration. Both paths the
pipeline uploads are dotted — `.ci-artifacts/` and `dist-app/.next/` — and the
action skips hidden paths by default *while still reporting success*. The first
Deploy run in this repository uploaded 13 files and 89 KB of a 70 MB bundle and
went green. Do not remove the flag.

## Stages

```
install → db:setup → db:seed → build → typecheck → lint → smoke
```

Two orderings are not arbitrary and should not be "tidied":

- **`db:setup` before everything.** `app/prisma/schema.prisma` generates its client to
  a custom path (`../generated/prisma`), and `lib/db.ts` imports it. Nothing compiles
  until it exists.
- **`typecheck` after `build`.** `app/tsconfig.json` includes `.next/types/**/*.ts`,
  which `next build` produces. Type-checking first yields nonsense errors.

`smoke` is the only stage that catches runtime breakage. This is not theoretical: a
deliberate fault injected into `app/app/login/page.tsx` during development of this
pipeline passed `lint`, `typecheck` **and** `build`, and was caught only by `smoke`
returning 500 on `/login`.

The pipeline always runs against `app/ci.db`, never `app/dev.db`. `prisma/seed.ts`
opens by truncating every table, so pointing the pipeline at a development database
would destroy its contents.

## The agent team, and why each model

The whole cost design rests on one mechanism: **a subagent's `model:` frontmatter
overrides the session model.** The driver session is launched with `--model haiku`
and stays cheap; each agent raises its own tier only where the work needs it.

| Agent | Model | Effort | Why this tier |
|---|---|---|---|
| `ci-triage` | haiku | low | Reads the raw log and classifies it. Highest token volume in the pipeline, lowest judgement — the single best place to spend the cheapest model |
| `ci-lint-fixer` | haiku | low | `eslint --fix` plus mechanical remainder; the correct edit is usually forced by the rule |
| `ci-type-fixer` | sonnet | medium | A type error is a statement about intent. The cheap fix is `any` or `@ts-ignore`, which is suppression, not repair |
| `ci-build-fixer` | sonnet | high | Next.js 16 and Prisma 7 failures are structural — error location and cause are often different files |
| `ci-root-cause` | opus | xhigh | Escalation only: triage returned `unknown`, or a fixer already failed. Rare by construction |
| `ci-guard` | sonnet | high | Must be stronger than the agent it audits. A reviewer weaker than the author approves anything |
| `ci-pr-author` | haiku | low | Summarising a finished diff |

`ci-guard` carries `disallowedTools: Edit, Write` deliberately. A reviewer able to
edit will fix its own objections instead of raising them, and the audit stops meaning
anything.

### Cost

Order-of-magnitude for one repair run, not a billing statement:

| Step | Model | ~in | ~out | ~$ |
|---|---|---|---|---|
| driver session | haiku | 30k | 3k | 0.045 |
| `ci-triage` | haiku | 25k | 1k | 0.030 |
| one fixer | sonnet | 50k | 6k | 0.240 |
| `ci-guard` | sonnet | 20k | 2k | 0.090 |
| `ci-pr-author` | haiku | 12k | 1k | 0.017 |
| | | | | **≈ 0.42** |

The same traffic entirely on Opus 5 is roughly $1.00, so role-based assignment saves
about 2.5×. On runs where triage answers `deps` or `flaky` and nothing is repaired,
the whole run stays on Haiku and the gap approaches 5×. An escalation to
`ci-root-cause` adds roughly $0.60 but only fires on an explicit condition.

Above all of it sits `--max-budget-usd 2.00`, a hard ceiling per run.

**Measured, not estimated:** the first full repair on GitHub — a
`react-hooks/set-state-in-effect` violation, triaged, repaired, audited, described
and turned into a PR — cost **$0.311** over 11 turns and 4m21s of wall clock. The
run touched `claude-haiku-4-5` and `claude-sonnet-5` only; Opus never loaded, which
is the cost design working as intended rather than luck. Treat the table above as
the shape and this figure as the scale.

Prices used (Haiku 4.5 $1/$5 per MTok, Sonnet 5 $3/$15, Opus 5 $5/$25) were current
when this was written; re-check before quoting them.

### Prompt caching

Caching is on by default in Claude Code — there is no flag to switch it on, only
`DISABLE_PROMPT_CACHING` to switch it off. What the pipeline does set is the
**TTL**, and it sets a different one for the driver than for the agents.

| Setting | Value | Where |
|---|---|---|
| `CLAUDE_CODE_PROMPT_CACHE_TTL` | `1h` | driver session |
| `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL` | `5m` | every `ci-*` agent |

On a Claude subscription the main conversation already defaults to 1 hour. **In
GitHub Actions it does not** — the workflow authenticates with an API key, and on
an API key the default is 5 minutes.

That default is wrong for the driver specifically. It idles for the entire time a
subagent works and for every re-run of `run-pipeline.mjs`, which is regularly
longer than five minutes, so its ~30k-token prefix expires and is re-written on
each turn. A 1-hour TTL keeps it warm across those gaps.

The agents stay at 5 minutes on purpose. Their turns are back-to-back; the
longest pause inside one is an `npm ci` or a `next build`, both under a minute.
A longer TTL would buy no additional hits while billing every cache write at the
higher 1-hour rate. Both values are set explicitly rather than left to the
default so that `ENABLE_PROMPT_CACHING_1H` in the environment cannot silently
flip the second one.

Two design choices elsewhere exist for the same reason:

- **`--exclude-dynamic-system-prompt-sections`** moves cwd, environment info and
  `git status` out of the system prompt and into the first user message. All
  three change between runs — this repository's `git status` is dozens of lines
  of untracked files — and anything volatile in the system prompt invalidates
  the cached prefix behind it.
- **The orchestrator never pastes the log into a subagent prompt**, it tells the
  agent to read `.ci-artifacts/failure.json` itself. Besides being fewer tokens,
  it keeps each agent's prompt prefix identical from run to run instead of
  varying with whatever failed.

Locally, `heal-local.mjs` applies the same two TTLs to the child process only, so
they never leak into an interactive session. Both are overridable — export either
variable before running and it wins.

## Guardrails

### What the agents cannot do

`scripts/ci/hooks/block-protected.mjs` runs as a `PreToolUse` hook and blocks with
exit code 2 regardless of permission mode. It refuses:

- any edit outside `app/`
- `.github/**` — an agent must not rewrite the gate that judges it
- `.claude/agents/**`, `.claude/settings.json`, `.claude/commands/ci-heal.md` — no
  weakening its own constraints
- `scripts/ci/**` — no editing the pipeline that decides whether it succeeded
- `app/package-lock.json`, `app/prisma/migrations/**`, `**/.env*`,
  `app/generated/**`, `app/.next/**`
- `git push`, `git commit`, `git reset --hard`, `npm install`, `npm publish`,
  `curl … | sh`, broad `rm -rf`

**The guard is inert unless `CI_HEAL=1` is set.** `heal-local.mjs` and
`self-heal.yml` both set it. Interactive sessions do not, so the hook never blocks a
human working in this repository and costs nothing in normal use.

Run `node scripts/ci/hooks/block-protected.test.mjs` after changing it — 27 cases
cover both what must be blocked and what must not.

### What the agents must not do

Every fixer is instructed that suppression is not a fix: no `eslint-disable`, no
`@ts-ignore`, no `as any` to erase a conflict, no relaxing `tsconfig`/`eslint`, no
`ignoreBuildErrors`, no deleting code to make a checker quiet. `ci-guard` then audits
the diff for exactly those patterns and rejects on any one of them.

When the guard rejects, the orchestrator reverts with `git checkout -- app/` and
stops. **No PR is opened.** Surfacing a dishonest fix is a successful outcome, not a
failed run.

### Recursion and runaway

`self-heal.yml` has three independent brakes:

1. it never runs on a branch named `ci-fix/**`, so a failed fix cannot trigger a fix
   of the fix
2. it skips if a `ci-fix/<short-sha>` branch already exists — one attempt per broken
   commit
3. `--max-budget-usd 2.00` plus `--max-turns 30`

The orchestrator additionally allows at most two repair attempts (the routed fixer,
then one escalation) before it stops and reports.

## Running it locally

You do not need a GitHub remote to use any of this.

```bash
node scripts/ci/run-pipeline.mjs                # full pipeline
node scripts/ci/run-pipeline.mjs --skip-install # deps already installed
node scripts/ci/run-pipeline.mjs --only=lint    # one stage
node scripts/ci/heal-local.mjs --skip-install   # pipeline, then the agent team
node scripts/ci/heal-local.mjs --dry            # show what would be dispatched
```

`heal-local.mjs` runs the agents with `--permission-mode bypassPermissions`, because
an unattended loop has nobody to answer a prompt; the guard hook is the real
boundary. Set `CI_HEAL_PERMISSION_MODE=acceptEdits` to approve calls yourself.

The orchestrator's own transcript is echoed and saved to `.ci-artifacts/heal.log`.
It is captured rather than inherited on purpose: under `stdio: 'inherit'` the output
vanished whenever the script's stdout was redirected to a file, which is precisely
when a run needs to be readable afterwards.

Always read `git diff` before committing anything the agents produced.

## Setting it up on GitHub

The repository currently has no remote, so none of the workflows can run yet.

1. Create the repository and push. `app/` must be committed — it is untracked today,
   and CI cannot see what git does not track. Commit `app/.gitignore` first so that
   `.next/` (hundreds of MB), `node_modules`, `generated/` and `*.db` are excluded.
2. Add repository secrets:
   - credentials for `self-heal.yml` — **one** of:
     - `ANTHROPIC_API_KEY`, an API key billed per token, or
     - `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token`, which bills against a
       Claude subscription instead.

     `self-heal.yml` passes both inputs, so adding either secret is enough — the
     unset one is ignored and no edit to the workflow is needed. `claude
     setup-token` is interactive: it opens a browser, and it needs a Claude
     subscription rather than API credits. The token it prints is a credential
     with your subscription behind it; paste it straight into
     `gh secret set CLAUDE_CODE_OAUTH_TOKEN` and do not commit it anywhere.
   - `AUTH_SECRET` — optional; the pipeline falls back to a CI-only value

   The **Claude GitHub App is not required** here. The action mints a token from
   it when none is given and fails with `401 … not installed` if it is absent,
   so the workflow passes `github_token: ${{ secrets.GITHUB_TOKEN }}`
   explicitly. Nothing in this design needs the app: the model never touches
   git, and the branch, commit, push and PR run in a plain shell step under the
   job's own permissions.
3. Settings → Actions → General → enable **Allow GitHub Actions to create and approve
   pull requests**, or `self-heal.yml` cannot open its PR.
4. `app/.env` holds a real `AUTH_SECRET` in plaintext on disk. It is gitignored, but
   rotate it and keep the new value only in GitHub Secrets.

## The fix PR needs one click before CI runs on it

The PR is opened by `github-actions[bot]`, and GitHub does not let events created
with `GITHUB_TOKEN` start workflow runs on their own — its own recursion guard. The
run is registered against the `ci-fix/**` branch and sits at **`action_required`**
with a zero-second duration until someone approves it, in the Checks tab or with:

```bash
gh api -X POST repos/<owner>/<repo>/actions/runs/<run_id>/approve
```

This is not a misconfiguration and it is not worth engineering around. Pushing with
a personal access token instead would make the run start by itself, at the price of
adding a long-lived credential with your identity behind it — a poor trade for
skipping one click on a PR a human has to read anyway. Just know that **an unapproved
`ci-fix` PR is an unverified one**: the green tick you are waiting for will not
appear until you ask for it.

## Turning it off

- Stop healing, keep the gate: delete `.github/workflows/self-heal.yml`.
- Stop the guard hook: remove the `hooks` block from `.claude/settings.json`, or set
  `"disableAllHooks": true`.
- Stop everything: delete the three workflow files. `scripts/ci/` remains usable by
  hand.

## Adding a stage

Add an entry to `STAGES` in `scripts/ci/stages.mjs` with an `id`, `cmd`, `category`,
`healable` flag and `timeoutMs`. Nothing else needs to change — not the workflow, not
the orchestrator. Set `healable: false` for anything an agent should never repair on
its own, such as a dependency install.

The `category` is what routes the failure to an agent, so reuse an existing one
(`lint`, `typecheck`, `build`, `smoke`, `deps`) unless you also add a fixer.

## Known limits

- **There is no test suite in this repository.** A green pipeline means lint, types,
  build and a route probe passed. It does not mean the behaviour is correct, and
  nothing here should be read as implying otherwise.
- **While `app/` is untracked, the guard audits files instead of a diff.** `ci-guard`
  reviews `git diff`, which is empty for an untracked tree — an audit that would
  approve anything. The failure contract therefore carries `appTracked`, and when it
  is `false` the guard falls back to grepping the touched files and reading the
  regions the errors pointed at. That is a narrower review than a diff, and both
  `heal-local.mjs` and the final report say so. Committing `app/` restores the full
  audit; in GitHub Actions it is always tracked, so the fallback never applies there.
- **`ci-guard` catches dishonesty, not behavioural regressions.** It is built to
  detect a fix that hides a failure; it does not verify that behaviour is preserved.
  This is not hypothetical. During development of this pipeline, a real run repaired
  a `react-hooks/set-state-in-effect` violation in `PlaybackRules.tsx` by removing
  local state and deriving the value straight from props. That is a legitimate,
  suppression-free fix and the guard correctly approved it — but it also means the
  control stops updating unless the parent feeds the new value back down. The PR body
  disclosed the change, and with no test suite nothing else would have caught it.
  **Read the diff.** A guard verdict of `approve` means "not a cover-up", not
  "behaviour is unchanged".
- **An agent writing to an absolute Windows path loses the file silently.** On one
  local run `ci-pr-author` wrote to `C:\Design-os\.ci-artifacts\pr.md`; the
  backslashes collapsed inside its heredoc and Windows substituted the colon, so the
  description landed in the repository root as `C\uF03ADesign-os.ci-artifactspr.md`
  and the run looked exactly like one where no description was written. The agent is
  now told to use the relative path and to `ls` the result. This is a Windows-only
  hazard — the same absolute path works on the Linux runner — which is precisely why
  it is easy to ship without noticing.

  Because a missing `pr.md` throws away a repair that was already made and already
  approved, `self-heal.yml` no longer fails in that case: it generates a blunt,
  factual PR body from `git diff --stat` and says plainly that no written rationale
  exists. A step the loop depends on needs a deterministic backstop, not only an
  instruction.
- **The PR body is written by a model and can contradict its own diff.** A live run
  produced a PR saying it *added* a `useEffect` to sync props into state when the
  diff had *removed* that effect along with the local state entirely — the agent had
  described the failing code quoted in `failure.json` instead of the repair. That is
  worse than no description, because a reviewer trusts it. `ci-pr-author` now has to
  read `git diff` first, is told the contract quotes the pre-fix code, and must paste
  a real `git diff --stat` into the body. Treat the prose as a claim and the stat
  block as the fact.
- Smoke probes four routes unauthenticated. It catches boot failures and server
  errors, not logic bugs behind a login.
- The root Design OS project is not covered at all.
- `app/AGENTS.md` is rewritten by `next dev`, so it is excluded from the changed-file
  list in the failure contract.
