# MusicCrawd — Product Overview

## Summary

MusicCrawd lets public venues (gyms, cafes, lounges) run background music that the crowd actually likes. Visitors join a live voting session tied to the venue and like/dislike the current track, while a recommendation engine builds the playlist from streaming catalogs (Spotify/YouTube Music) within the rules the venue owner sets.

**Problems & Solutions:**

- **Music doesn't match the crowd's taste** — Visitors vote like/dislike on the track currently playing, and the recommendation engine continuously adjusts the playlist toward the majority's real-time preferences.
- **Venue owners have no control over what plays** — A client panel lets owners define flexible rules for their instance — allowed genres, BPM/energy ranges, and a track/artist blacklist — so crowd voting always stays within the venue's brand.
- **Managing music across multiple locations is hard** — A platform admin area lets an operator create and manage a separate instance per location from one place, each with its own rules, link, and stats.
- **No visibility into what the audience actually likes** — Every like/dislike is captured per instance, giving owners aggregated data on audience music preferences over time. The engine keeps a rolling 3-month history so recommendations reflect sustained taste, not just a single session's noise.

**Key Features:**
- Anonymous, geo-gated voting sessions — visitors verify they're within the venue's radius (100m default, configurable) to join; sessions expire after 4 hours
- Like/dislike voting on the currently playing track
- Playlist/recommendation engine that pulls tracks from streaming integrations (Spotify/YouTube Music) and re-ranks based on live votes, weighted against each instance's rolling 3-month voting history
- Client panel for per-instance rules: genres, BPM/energy range, blacklist, geofence radius, voting stats
- Platform admin area to create and manage instances across multiple venues, with billing and global analytics
- Client accounts can own and manage multiple venue instances (e.g. a gym chain)

## Planned Sections

1. **Platform Admin** — Super-admin area to create and manage client accounts and venue instances, with billing and cross-venue analytics.
2. **Client Panel** — Venue owner dashboard to configure an instance's genre/BPM/energy rules, blacklist, geofence radius, and view voting stats.
3. **Voting App** — The anonymous, geo-gated visitor experience for joining a venue's session and liking/disliking the currently playing track.
4. **Playlist Engine** — The recommendation engine's monitoring view: pulls tracks from streaming integrations and continuously re-ranks the playlist based on live votes, the instance's rules, and a rolling 3-month window of that instance's voting history.

## Product Entities

- **ClientAccount** — The venue owner's account; can own and manage one or more venue instances (e.g. a single gym or a whole chain)
- **Instance** — A specific venue's configured deployment of MusicCrawd; holds its geolocation point, geofence radius, and shareable link/QR
- **PlaybackRule** — The constraints a client defines for an instance's music selection: allowed genres, BPM/energy range, and a track/artist blacklist
- **Session** — An anonymous visitor session created after a successful geolocation check against an instance; expires after 4 hours or when the visitor leaves the radius
- **Track** — A song sourced from a connected streaming catalog, with metadata (genre, BPM, energy) used for filtering and recommendations
- **Vote** — A like or dislike cast by a session on the currently playing track; retained per instance on a rolling 3-month basis
- **Playlist** — The live, ordered queue of tracks currently playing at an instance, continuously reordered by the recommendation engine

See `data-shapes/README.md` for how these map to each section's UI-facing types.

## Design System

**Colors:**
- Primary: `red` — accent points only (active CTA, "now playing" tag, alerts) — never a large fill
- Secondary: `zinc` — text, icons, UI chrome (near-black)
- Neutral: `stone` — backgrounds, cards, borders (warm off-white)

**Typography:**
- Heading: Playfair Display
- Body: Inter
- Mono: IBM Plex Mono

Visual direction: editorial/art-poster mood — black-and-white photography feel with a single bold red accent used sparingly. See `design-system/` for full tokens and `product/design-system/style-notes.md` (in the Design OS project) for the underlying rationale.

## Implementation Sequence

Build this product in milestones:

1. **Design Tokens & Platform Admin Shell** — Set up design tokens and the Platform Admin application shell (wraps the Platform Admin and Playlist Engine sections)
2. **Client Panel Shell** — Set up the Client Panel application shell (wraps the Client Panel section)
3. **Platform Admin** — Manage client accounts and venue instances, billing, analytics (renders inside the Platform Admin shell)
4. **Client Panel** — Venue owner dashboard: dashboard, queue, playback rules, voting stats, settings (renders inside the Client Panel shell)
5. **Voting App** — Anonymous visitor voting experience (standalone, no shell)
6. **Playlist Engine** — Recommendation engine monitoring view (renders inside the Platform Admin shell)

Each milestone has a dedicated instruction document in `product-plan/instructions/incremental/`.
