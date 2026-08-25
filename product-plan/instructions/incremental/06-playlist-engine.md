# Milestone 6: Playlist Engine

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 1 (Platform Admin Shell) complete

---

## About This Handoff

**What you're receiving:**
- Finished UI designs (React components with full styling)
- Product requirements and user flow specifications
- Design system tokens (colors, typography)
- Sample data showing the shape of data components expect
- Test specs focused on user-facing behavior

**Your job:**
- Integrate these components into your application
- Wire up callback props to your routing and business logic
- Replace sample data with real data from your backend
- Implement loading, error, and empty states

The components are props-based — they accept data and fire callbacks. How you architect the backend, data layer, and business logic is up to you.

---

## Goal

Implement the Playlist Engine feature — the recommendation engine's monitoring view: pulls tracks from streaming integrations and continuously re-ranks the playlist based on live votes, the instance's rules, and a rolling 3-month window of that instance's voting history. This is a read-only observability view for the platform operator.

## Overview

From the operator's perspective, Playlist Engine is a diagnostic window into the recommendation engine, not a control panel. The operator opens it to answer two questions: "Is every instance's engine healthy right now?" and, for any one instance, "Why is the queue ordered the way it is?" There is nothing here to edit playback rules, connect/disconnect streaming accounts, or manually reorder/skip/remove tracks — those actions live in Client Panel. This view exists purely so the operator can see and diagnose engine behavior across every venue instance.

**Key Functionality:**
- An overview of all instances' engine health: engine status (active / idle / offline), catalog sync status, and current queue size, at a glance
- Catalog sync status per instance, including surfacing the exact error message when a sync has failed (e.g. expired streaming token, suspended account)
- The ability to drill into a single instance's live queue: each track's overall score plus the weighted breakdown behind it (live votes, rolling 3-month history, rule fit), with the currently playing track clearly highlighted

## Components Provided

- `EngineOverview` — Top-level overview screen: header with instance count and sync-issue attention count, plus the responsive instance list (desktop table / mobile cards).
- `EngineInstanceRow` / `EngineInstanceCard` — Desktop table row and mobile card for a single instance.
- `EngineStatusBadge` — Badge for engine status (`Active` / `Idle` / `Offline`).
- `CatalogSyncBadge` — Badge for catalog sync status (`Synced` / `Syncing` / `Sync error`).
- `CatalogSyncCard` — Detail-view card: provider, sync status, last-synced time, track count, and error message when sync status is `error`.
- `QueueTrackRow` — A single queue row: rank, title/artist, "Now playing" highlight, overall score, and the votes/history/rules breakdown meters.
- `InstanceEngineDetail` — Top-level detail screen: back navigation, instance header, catalog sync card, and current queue (or its empty state).

## Props Reference

Key types (see `types.ts`): `EngineInstance`, `CatalogSync`, `QueuedTrack`, `ScoreBreakdown`.

| Callback | Component | Triggered when |
|---|---|---|
| `onSelectInstance(instanceId)` | `EngineOverview` | Operator clicks an instance row/card to open its engine detail view |
| `onBack()` | `InstanceEngineDetail` | Operator navigates back to the overview |

This section is read-only — there are no mutation callbacks. Wire both callbacks to your routing (e.g. push/pop a route with the instance ID) rather than any state mutation.

## Expected User Flows

**1. Review Engine Health Across Instances**
1. Operator opens the Playlist Engine overview.
2. Sees every instance's engine status, catalog sync status, and queue size at a glance.
3. Notices the header's attention count and spots an instance with a catalog sync issue.
   - Outcome: operator knows, without opening anything, which instances need attention.

**2. Drill Into an Instance's Queue**
1. Operator clicks an instance row/card (`onSelectInstance` fires).
2. Detail view opens: reviews the catalog sync card (provider, status, last synced, track count, error if any).
3. Reviews the current queue: which track is playing now, its score, and how much of that score came from votes vs. history vs. rule fit.
4. Clicks "All instances" (`onBack` fires) to return to the overview and check another instance.
   - Outcome: operator can explain why a given track is ranked where it is, and can identify a catalog sync problem and its cause.

**3. Diagnose a Catalog Sync Failure**
1. Operator spots a "Sync error" badge on the overview.
2. Drills into that instance and reads the exact error message in the catalog sync card (e.g. an expired token or a suspended account).
   - Outcome: operator knows precisely what's broken and can direct the client to fix it in Client Panel Settings (this view has no fix-it controls itself).

## Empty States

- An instance with an empty queue (queue panel shows "Queue is empty" instead of a blank list)
- A catalog sync in an error state (badge + error message panel, no crash on `errorMessage: null` cases elsewhere)

## Testing

See `product-plan/sections/playlist-engine/tests.md`.

## Files to Reference

- `product-plan/sections/playlist-engine/README.md`
- `product-plan/sections/playlist-engine/tests.md`
- `product-plan/sections/playlist-engine/components/`
- `product-plan/sections/playlist-engine/types.ts`
- `product-plan/sections/playlist-engine/sample-data.json`
- `product-plan/sections/playlist-engine/engine-overview.png`, `instance-engine-detail.png`

## Done When

- [ ] Overview and detail views render with real data
- [ ] Catalog sync error states display the error message
- [ ] Empty queue state displays properly
- [ ] Score breakdown (votes/history/rule-fit) renders accurately per track
- [ ] Navigation between overview and detail works
- [ ] No controls exist to alter engine behavior (read-only by design)
- [ ] Matches the visual design (see screenshots)
- [ ] Responsive on mobile
