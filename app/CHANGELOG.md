# Changelog

Fixes found and applied during error-sweep passes (checking browser console + dev server log on every route, using a clean browser profile with no extensions to avoid extension-noise false positives).

## 2026-08-14

- Fixed invoice amount display bug on `/admin/clients/[id]` — was dividing by 100 assuming cents, but `Invoice.amount` is stored as whole dollars. Changed `${(inv.amount / 100).toFixed(2)}` to `${inv.amount.toLocaleString()}`.
- Fixed Analytics page "Votes per day" chart rendering as empty/invisible bars — CSS percentage-height bug: the bar's `height: X%` had no explicit-height parent to resolve against. Added `h-full` + `justify-end` to the column wrapper div.
- Fixed seed data producing identical vote totals across multiple active instances on the Analytics "Top instances" ranking — synthetic 14-day history generator used the same formula with no per-instance variation. Added a deterministic per-instance size/phase factor derived from a hash of the instance slug.
- Fixed seed data anchored to a fixed calendar date range (2026-07-25 to 2026-08-07) causing the Analytics "last 14 days" window to be half-empty once the actual date moved past 2026-08-07. Changed to relative `daysAgo(n)` anchoring so seeded history always covers the most recent 14 days regardless of when the seed runs.
- Added `suppressHydrationWarning` to `<html>`/`<body>` in `app/layout.tsx` — mitigates a hydration-mismatch console error caused by a browser extension (Bitdefender-style `bis_skin_checked`/`bis_register` attribute injection), not an app bug.

### Full error-sweep pass (clean browser, no extensions)

Restarted the dev server fresh and walked every route with a clean Playwright browser session, checking `browser_console_messages` (errors/warnings) after each navigation and exercising real mutations, not just page loads:

- `/login`, `/admin/clients`, `/admin/clients/[id]`, `/admin/instances`, `/admin/analytics`, `/admin/settings`, `/admin/billing` (redirect), `/admin/playlist-engine`, `/admin/playlist-engine/[instanceId]` — all clean.
- `/panel/dashboard`, `/panel/queue`, `/panel/rules` (toggled a genre, removed a blacklist entry), `/panel/stats`, `/panel/settings` (switched instances, viewed a catalog-sync-error account) — all clean.
- `/vote/[slug]` with mocked geolocation: inside-geofence join, cast/switch a vote (verified live tally + `TrackStat` update), outside-geofence blocked screen, nonexistent-slug 404 — all clean. (The 404 case logs one browser network-error console line for the document's own 404 response — that's normal browser behavior for any 404 page, not an app bug.)
- Admin mutation flows: created a client via "New Client", verified it appeared, then deleted it via the confirm dialog — clean.
- Restarted the dev server once more from a killed state to confirm a completely fresh boot is also clean.

Result: **zero real application errors found in this pass.** No further code changes were needed.
