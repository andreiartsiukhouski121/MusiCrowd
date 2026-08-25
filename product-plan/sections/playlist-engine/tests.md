# Playlist Engine — Test Specs

## Overview
These are UI-behavior test specs for the Playlist Engine section: the `EngineOverview` list and the `InstanceEngineDetail` drill-down. This section is strictly read-only/observability — there is no engine, rule, or queue mutation to test, only correct rendering and navigation.

---

## User Flow Tests

1. **Review engine health across instances**
   - Render `EngineOverview` with a list of instances.
   - Verify the header shows the correct instance count (e.g. "8 instances").
   - Verify each row/card shows: instance name, client name + city, engine status badge, catalog sync badge (+ last-synced time), and queue size.
   - Verify an instance with `catalogSync.status === 'error'` is counted in the header's "catalog sync issue(s)" summary, and the summary is hidden/omitted when no instance has a sync error.

2. **Drill into an instance's queue**
   - Click an instance row (desktop) or card (mobile) in `EngineOverview`.
   - Verify `onSelectInstance` fires once with the correct `instanceId`.
   - Render `InstanceEngineDetail` for that instance and verify the header shows instance name, client name, and city.
   - Verify the `CatalogSyncCard` shows provider name ("Spotify" / "YouTube Music"), sync status badge, last-synced time, and track count.
   - Verify the queue renders each track in `position` order, each showing rank number, title, artist, overall score, and the three breakdown meters (Votes / History / Rules).

3. **Back navigation**
   - From `InstanceEngineDetail`, click "All instances".
   - Verify `onBack` fires exactly once with no arguments.

---

## Empty State Tests

- **Empty queue**: Render `InstanceEngineDetail` with `queue: []`. Verify the queue panel shows the empty state ("Queue is empty" / "The engine has no tracks ranked for this instance right now.") instead of an empty `<ol>`, and the track count in the panel header reads "0 tracks".
- **Catalog sync in error state**: Render `CatalogSyncCard` (or the full detail view) with `catalogSync.status === 'error'` and a non-null `errorMessage`. Verify the "Sync error" badge renders and the error message panel displays the exact `errorMessage` text (e.g. "YouTube Music token expired — reconnect the account in Client Panel Settings to resume syncing.").
- **No instances**: Render `EngineOverview` with `instances: []`. Verify the "No instances yet" empty state renders instead of the table/card list.

---

## Component Interaction Tests

- **`EngineStatusBadge`**: Renders "Active" for `'active'`, "Idle" for `'idle'`, "Offline" for `'offline'` — each with its corresponding icon/color treatment (red styling for offline).
- **`CatalogSyncBadge`**: Renders "Synced" for `'synced'`, "Syncing" for `'syncing'` (with spinning icon), "Sync error" for `'error'` (red styling).
- **`EngineInstanceRow` / `EngineInstanceCard`**: Clicking anywhere on the row/card invokes `onView` exactly once; verify both the desktop table row (`md:` and above) and the mobile card render for the same instance data and stay in sync (same badges, same queue size).
- **`QueueTrackRow`**: When `track.isCurrent` is `true`, verify the "Now playing" badge renders and the row receives the highlighted background treatment; when `false`, neither appears. Verify the score number and all three breakdown values (`voteScore`, `historyScore`, `ruleFitScore`) render as both a proportional meter width and an adjacent numeric label.
- **`InstanceEngineDetail`**: Verify the queue track count in the panel header always matches `queue.length` (singular "1 track" vs. plural "N tracks").

---

## Edge Cases

- **Very long instance names**: An instance name (or client name / city) long enough to overflow its container truncates with an ellipsis rather than breaking layout, in both the row and card variants.
- **Many instances**: `EngineOverview` renders correctly with a large number of instances (e.g. 50+) without layout breakage; the table/card list scrolls naturally within the page.
- **All-zero scores**: A track with `score: 0` and all of `voteScore`, `historyScore`, `ruleFitScore` at `0` renders its meters at 0% width (not collapsed/hidden) and displays "0" for each numeric label, rather than erroring or rendering `NaN`.
- **Single-track queue**: A queue with exactly one track (which is also `isCurrent: true`) renders correctly with no rank-ordering ambiguity, and the panel header reads "1 track".

---

## Accessibility Checks

- Instance rows/cards and the "All instances" back button are real interactive elements (`<button>`), reachable and operable via keyboard (Tab + Enter/Space), not `<div onClick>`.
- Status and sync badges convey status via text label ("Active", "Sync error", etc.) in addition to color/icon, so status is not color-only.
- Score meters expose their numeric value as visible text (not only bar width), so the score breakdown is readable without relying on precise bar-length perception.
- Color contrast for badges and the error-message panel meets WCAG AA in both light and dark mode (red-on-light and red-on-dark text/background pairs).
- The "Now playing" badge is not the only signal of current-track status — the row's background highlight is a secondary cue, but the badge text itself is the accessible identifier.

---

## Sample Test Data

Use `sample-data.json` (`instances` + `queuesByInstance`) for realistic fixtures. Notable cases already present:

- **Sync error with message**: `inst-anchor-main` (`catalogSync.status: "error"`, YouTube Music token expired) and `inst-brew-flagship` (`catalogSync.status: "error"`, account suspended, `trackCount: 0`).
- **Syncing**: `inst-pulse-uptown` (`catalogSync.status: "syncing"`).
- **Offline engine**: `inst-pulse-eastside` (`engineStatus: "offline"`, `queueSize: 0`, empty queue).
- **Idle engine**: `inst-ironclad-central` (`engineStatus: "idle"`).
- **Empty queue with active engine**: `inst-summit-riverside` and `inst-brew-flagship` (`queueSize: 0`, `queuesByInstance[id]: []`).
- **Largest queue**: `inst-velvet-main` (9 tracks) — good for verifying rank ordering and current-track highlight ("Velvet Rope" at position 0).
