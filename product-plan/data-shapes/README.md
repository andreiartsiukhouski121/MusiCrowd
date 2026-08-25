# UI Data Shapes

These types define the shape of data that the UI components expect to receive as props. They represent the **frontend contract** — what the components need to render correctly.

How you model, store, and fetch this data on the backend is an implementation decision. You may combine, split, or extend these types to fit your architecture.

## Entities

- **ClientAccount** — A venue owner's account, can own multiple instances (used in: platform-admin)
- **Instance** — A venue's deployment of MusicCrawd; appears with a different shape per section's point of view (used in: platform-admin, client-panel, playlist-engine as `EngineInstance`, voting-app as `Venue`)
- **PlaybackRule** — Genre/BPM/energy/blacklist/geofence rules for an instance (used in: client-panel)
- **BlacklistEntry** — A blacklisted track or artist within a PlaybackRule (used in: client-panel)
- **Track** — A song sourced from a streaming catalog, with genre/BPM/energy metadata (used in: client-panel, voting-app; appears as `QueuedTrack` in playlist-engine)
- **Vote / VoteTally** — Like/dislike counts on a track (used in: voting-app as `VoteTally`, aggregated into `VotingStats` in client-panel)
- **Session** — An anonymous visitor session (used in: voting-app)
- **Playlist / Queue** — The live, engine-ordered track queue (used in: client-panel as `QueueTrack[]`, playlist-engine as `QueuedTrack[]` with score breakdown)
- **Invoice** — A billing invoice/payment record (used in: platform-admin, client-panel)
- **CatalogSync** — Streaming catalog sync health for an instance (used in: playlist-engine; related to `StreamingConnection` in client-panel)

## Per-Section Types

Each section includes its own `types.ts` with the full interface definitions (data shapes + component Props):

- `sections/platform-admin/types.ts`
- `sections/client-panel/types.ts`
- `sections/voting-app/types.ts`
- `sections/playlist-engine/types.ts`

## Combined Reference

See `overview.ts` for all entity (data) types aggregated in one file, for a quick cross-section reference. Component Props interfaces are intentionally excluded from `overview.ts` — they stay in each section's own `types.ts` alongside the components that use them.

## Note on Overlapping Concepts

Because each section was designed from a different user's point of view (platform operator, venue owner, anonymous visitor, recommendation engine), the same underlying concept sometimes has a different shape or name per section — e.g. an "instance" is `Instance` in platform-admin and client-panel, `EngineInstance` in playlist-engine, and `Venue` in voting-app. When implementing the backend, you'll likely want one canonical `Instance`/`Venue` model (see `product/data-shape/data-shape.md` for the product's conceptual entity relationships) and can map it to whichever section-specific shape each UI needs.
