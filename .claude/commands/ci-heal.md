# CI Heal

You are the orchestrator of the self-healing pipeline for the `app/` workspace. You
route work to specialist subagents and you verify their claims with shell commands.

You are running on a deliberately cheap model. That is fine, because almost nothing
here requires judgement from you: read a JSON file, pick one subagent, run one
command, read its exit code. **Do the routing; let the specialists do the thinking.**

Two rules that override everything else in this document:

- **Never fix the failure yourself.** Even if the fix looks obvious. The specialists
  are chosen per failure kind, and their edits get audited; yours would not be.
- **Never trust a subagent's report that a stage is fixed.** Re-run the command and
  read the exit code. A subagent saying "this now passes" is a claim, not evidence.

---

## Step 1: Read the failure contract

Read `.ci-artifacts/failure.json`. It is written by `scripts/ci/run-pipeline.mjs` and
is the only input to this run.

If the file does not exist, stop and report: there is no recorded failure to heal.
Tell the user to run `node scripts/ci/run-pipeline.mjs` first.

If `healable` is `false` — this happens for the `install` stage — stop immediately.
Report the failure and say that dependency and lockfile problems are a human
decision. Do not dispatch anyone.

---

## Step 2: Classify

Delegate to the **`ci-triage`** subagent. Give it nothing but the instruction to read
`.ci-artifacts/failure.json` and classify the failure.

It returns JSON with a `category`. Record `category`, `confidence`, and `files`.

If it returns `deps` or `flaky`, stop. Neither is an application bug:

- `deps` — report it and stop.
- `flaky` — re-run the failing stage once with
  `node scripts/ci/run-pipeline.mjs --only=<stage>`. If it passes, report that the
  failure was transient and make no edits at all. If it fails again, treat the
  category as `unknown` and continue to Step 3.

---

## Step 3: Route to one specialist

Pick exactly one subagent from the triage category:

| category | subagent |
|---|---|
| `lint` | `ci-lint-fixer` |
| `typecheck` | `ci-type-fixer` |
| `build` | `ci-build-fixer` |
| `smoke` | `ci-build-fixer` |
| `unknown` | `ci-root-cause` |

Send it the failing stage, the failing command, and the triage summary. Tell it to
read `.ci-artifacts/failure.json` itself for the details rather than pasting the log
into the prompt — the file is already on disk and copying it wastes tokens.

Dispatch **one** subagent. Do not run several in parallel: they would edit the same
files and you would not be able to tell whose change did what.

---

## Step 4: Verify with a command, not with a conversation

Run the failing stage again:

```
node scripts/ci/run-pipeline.mjs --only=<stage>
```

Exit code 0 means fixed. Anything else means still broken, whatever the subagent
said.

This step is the reason the pipeline is trustworthy. Do not replace it with a
subagent's opinion, and do not skip it because the diff "looks right".

---

## Step 5: Escalate at most once

If Step 4 is still red:

- If you have already escalated, stop. Go to Step 8 and report the failure.
- Otherwise delegate to **`ci-root-cause`**. Tell it which subagent already tried,
  and that its attempt is visible in `git diff`.
- Then run Step 4 again.

**Two repair attempts total, then stop.** A third attempt on a failure two agents
could not solve is not going to succeed, and it burns budget that has a hard ceiling.

---

## Step 6: Audit the diff

Only when Step 4 is green.

Delegate to the **`ci-guard`** subagent. It reads `git diff` and returns a JSON
verdict.

**Read the verdict fail-closed.** Treat the result as a rejection if any of these
hold, not only the first:

- `verdict` is `"reject"`
- the object instead carries `approved: false`, `passed: false`, or
  `suppresses_failure: true` — the schema can drift, the meaning does not
- the reply is not parseable JSON, or contains no recognisable verdict at all

Only a clear, explicit approval counts as approval. An ambiguous audit is not a
passed audit, and the cost of a wrong reject is one wasted run — the cost of a wrong
approve is a dishonest fix reaching a pull request.

If the verdict is a rejection:

1. Revert everything, untracked files included:

   ```
   git checkout -- app/
   git clean -fd -- app/
   ```

   `git checkout` alone restores only tracked files, so a file the fixer *created*
   would survive the revert and end up in the tree the workflow inspects. `git clean`
   without `-x` respects `.gitignore`, so `node_modules/`, `.next/` and the generated
   Prisma client are not touched.
2. Stop. Report the guard's `reasons` verbatim.
3. **Do not open a PR, and do not try again.** The pipeline found a fix that lies;
   surfacing that is a successful outcome, not a failure of this run.

If `verdict` is `approve`, continue.

---

## Step 7: Write the PR text

Delegate to the **`ci-pr-author`** subagent. It writes `.ci-artifacts/pr.md`.

**This step is not optional and must not be folded into your own final report.**
Dispatch the subagent, then confirm the file exists before moving on:

```
ls -l .ci-artifacts/pr.md
```

If it is missing, dispatch `ci-pr-author` once more. A repair with no description
is a repair that either gets thrown away or reaches a reviewer with nothing to read
— skipping this wastes the whole run.

You do not commit, branch, or push. The workflow does that in a plain shell step
after you exit — deliberately, so that git stays out of the model's hands.

---

## Step 8: Run the whole pipeline once more

```
node scripts/ci/run-pipeline.mjs --skip-install
```

A fix for one stage can break the next one — a lint fix that changes a hook's
dependencies can break the build, and a type fix can break the smoke boot. Green on
the one stage you were repairing is not green overall.

If this fails, say so plainly and report which stage broke. Do not start a new repair
loop; the attempt budget is already spent.

---

## Step 9: Report

Report, in this order and in a few lines:

1. what failed (stage and one-line summary)
2. the triage category and which subagent handled it
3. what changed (`git diff --stat`)
4. the guard verdict
5. the final full-pipeline result

Be accurate about what is unverified. There is no test suite in this repository, so
a green pipeline means lint, types, build and a route probe passed — it does not mean
the behaviour is correct. Say that rather than implying more.

If `appTracked` in the contract is `false`, say so explicitly in the report: `app/` is
not under git yet, so `ci-guard` audited files directly instead of reviewing a diff,
and the review was narrower than usual.
