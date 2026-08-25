# Playlist Engine

## Overview
Playlist Engine is a read-only, internal monitoring view for the platform operator to observe how the recommendation engine is behaving across all venue instances. It surfaces each instance's streaming catalog sync health and, per instance, a live breakdown of why the current queue is ordered the way it is.

## User Flows
- Operator opens the Playlist Engine overview to see every instance's engine health at a glance: catalog sync status, current queue size, and engine status (active / idle / offline)
- Operator selects an instance from the overview to open its engine detail view
- Operator reviews the instance's catalog sync panel (provider, sync status, last synced time, track count, and any sync error)
- Operator reviews the instance's current queue, where each track shows its computed score and the breakdown behind it (live vote weight, rolling 3-month history weight, rule-fit weight)
- Operator navigates back to the overview to check another instance

## Design Decisions
- **Purely observability, no controls**: There is nothing anywhere in this view to alter engine behavior, edit playback rules, or manage the queue (skip/remove/reorder). It exists solely so the operator can see and diagnose engine behavior, consistent with the spec's "Out of Scope" list (rule editing and queue control stay in Client Panel).
- **Catalog sync health card with error messaging**: `CatalogSyncCard` always shows provider, status badge, last-synced time, and track count; when `status` is `'error'`, it additionally renders a dedicated red error panel with the human-readable `errorMessage` (e.g. an expired streaming token or a suspended account) so the operator can immediately understand what needs fixing and where (the message points back to Client Panel Settings).
- **Score breakdown as three weighted meters**: Each `QueueTrackRow` renders `voteScore`, `historyScore`, and `ruleFitScore` as three small horizontal meters (Votes / History / Rules) alongside the numeric overall `score`, so the operator can see at a glance which factor is driving (or hurting) a track's rank.
- **Current track highlighted**: The track where `isCurrent` is true gets a distinct background tint and a "Now playing" badge in both the queue list and its score treatment, making it unambiguous which track is live right now versus queued next.
- **Responsive table/card pattern**: `EngineOverview` renders a desktop `<table>` (via `EngineInstanceRow`, shown at `md:` and above) and an equivalent stacked card list on mobile (via `EngineInstanceCard`), both driven by the same instance data and `onView` interaction.
- **Attention count in the header**: The overview header surfaces a running count of instances with a catalog sync error so the operator can triage without scanning every row.

## Data Shapes

**Entities:** EngineInstance, CatalogSync, QueuedTrack

**From global entities:** Instance, Playlist, Track, Vote — see `product/data-shape/data-shape.md` (this section is the engine's point of view on the same underlying instances/playlists)

## Visual Reference
See `engine-overview.png` and `instance-engine-detail.png` for the target UI design.

## Components Provided
- `EngineOverview` — Top-level overview screen: header with instance count and sync-issue attention count, plus the responsive instance list.
- `EngineInstanceRow` / `EngineInstanceCard` — Desktop table row and mobile card for a single instance, showing name/client/city, engine status badge, catalog sync badge + last-synced time, and queue size.
- `EngineStatusBadge` — Badge for engine status (`Active` / `Idle` / `Offline`).
- `CatalogSyncBadge` — Badge for catalog sync status (`Synced` / `Syncing` / `Sync error`).
- `CatalogSyncCard` — Detail-view card showing provider, sync status, last-synced time, track count, and the error message when sync status is `error`.
- `QueueTrackRow` — A single row in the engine-ordered queue: rank, title/artist, "Now playing" highlight when current, overall score, and the votes/history/rules breakdown meters.
- `InstanceEngineDetail` — Top-level detail screen: back-to-overview navigation, instance header (name, client, city), the `CatalogSyncCard`, and the current queue (or its empty state).

## Callback Props

| Callback | Component | Triggered when |
|---|---|---|
| `onSelectInstance(instanceId)` | `EngineOverview` | Operator clicks an instance row/card to open its engine detail view |
| `onBack()` | `InstanceEngineDetail` | Operator navigates back to the overview |

This section is read-only — there are no mutation callbacks (no editing rules, no queue control, no sync management). All data flows one way, from props into the UI.
