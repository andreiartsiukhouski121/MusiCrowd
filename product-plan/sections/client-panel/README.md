# Client Panel

## Overview

Client Panel is the venue owner's dashboard for monitoring and configuring a single instance's music experience. Owners can review instance status and alerts, watch the live recommendation-engine-driven queue, tune playback rules (genres, BPM/energy, blacklist, geofence radius), analyze voting stats, and manage instance settings — including the streaming catalog connection and their own subscription billing. Accounts managing more than one instance (e.g. a gym chain) can switch between instances from within the section.

## User Flows

- Owner switches between instances via an instance switcher (for accounts managing multiple venues), which updates every view to reflect the selected instance
- Owner opens the Dashboard to see instance status (online/offline, active sessions, current track) and any alerts/notices (e.g. a geofence issue or no tracks matching the current rules)
- Owner opens Now Playing / Queue to view the current track and the upcoming queue (view-only — the recommendation engine drives ordering, no manual skip/remove controls)
- Owner opens Playback Rules to configure allowed genres, BPM/energy range, a blacklist of tracks/artists, and the geofence radius, with changes saving inline
- Owner opens Voting Stats to review the vote trend over the rolling 3-month window, top/bottom-voted tracks, a genre/energy preference breakdown, and session volume over time
- Owner opens Settings to view/edit instance details, get the shareable link/QR code, connect or disconnect their Spotify/YouTube Music account and choose which catalogs/playlists feed the engine, and manage billing (current plan, payment method, invoice history)

## Design Decisions

- **Instance switcher pattern**: A single dropdown (`InstanceSwitcher`) is shared across all five views via `InstanceSwitcherProps`, so accounts with more than one instance get consistent switching behavior everywhere. It only renders when an account has more than one instance.
- **Card-based dashboard**: The Dashboard uses discrete cards (`InstanceStatusCard`, `CurrentTrackCard`, `AlertsList`) rather than a single dense panel, so status, now-playing, and alerts can each communicate at a glance and degrade gracefully to an empty state.
- **Inline-saving Playback Rules**: There is no modal or explicit "Save" step — genre toggles, BPM/energy sliders, geofence radius, and blacklist add/remove all fire their callback immediately on change, matching the spec's "no modal" requirement. `DualRangeSlider` is a standalone, reusable two-thumb range control built from native range inputs (no charting/slider library dependency).
- **Charts for Voting Stats**: `VoteTrendChart` and `SessionVolumeChart` are hand-rolled inline SVG components (no charting library dependency) with hover/touch tooltips and a `sr-only` data table fallback for screen readers. `TrackRankList` and `GenreBreakdownBars` render as simple, accessible list/bar markup rather than chart primitives.
- **Combined Settings**: Settings brings together instance identity (`InstanceDetailsCard`), the shareable join link/QR (`ShareableLinkCard`), the streaming catalog connection (`StreamingIntegrationCard`), and the full billing panel (`BillingPlanCard`, `PaymentMethodCard`, `InvoiceHistoryCard`) as a single stacked-card page, since all of them are one-per-account/instance settings an owner configures infrequently.
- **View-only queue**: `NowPlaying`/`QueueTrackRow` intentionally omit any skip/remove/reorder affordance — the recommendation engine owns queue ordering entirely, per the section's "Out of Scope."

## Data Shapes

**Entities:** Instance, Alert, Track, QueueTrack, BlacklistEntry, PlaybackRule, VoteTrendPoint, TopTrack, GenreBreakdownEntry, SessionVolumePoint, VotingStats, ConnectedCatalog, StreamingConnection, PaymentMethod, Invoice, BillingInfo

**From global entities:** Instance, PlaybackRule, Track, Vote (aggregated into VotingStats) — see `product/data-shape/data-shape.md`

See `types.ts` for full field-level definitions and the five view Props interfaces (`DashboardProps`, `NowPlayingProps`, `PlaybackRulesProps`, `VotingStatsProps`, `SettingsProps`), and `sample-data.json` for example data.

## Visual Reference

See `dashboard.png`, `now-playing.png`, `playback-rules.png`, `voting-stats.png`, `settings.png`.

## Components Provided

**Dashboard**
- `Dashboard` — Top-level view: header, instance switcher, status/now-playing cards, alerts list
- `InstanceStatusCard` — Online/offline status, active session count, city, geofence radius
- `CurrentTrackCard` — Current track title/artist/genre/BPM/energy/duration with a "LIVE" badge
- `AlertsList` — Dismissible list of severity-tagged alerts/notices, with an empty state

**Now Playing / Queue**
- `NowPlaying` — Top-level view: header, instance switcher, now-playing hero, upcoming queue
- `QueueTrackRow` — A single ordered queue row (position, title, artist, genre, BPM, duration)

**Playback Rules**
- `PlaybackRules` — Top-level view: header, instance switcher, genre/BPM-energy/geofence/blacklist sections, all saving inline
- `DualRangeSlider` — Reusable two-handle range slider (used for BPM and energy ranges)
- `BlacklistManager` — Add track/artist to blacklist, search, and remove entries, with an empty state

**Voting Stats**
- `VotingStats` — Top-level view: header, instance switcher, vote trend, session volume, top/bottom tracks, genre breakdown
- `VoteTrendChart` — Line chart of likes/dislikes over the rolling window, with hover tooltip
- `SessionVolumeChart` — Bar chart of session counts over time, with hover tooltip
- `TrackRankList` — Ranked list of tracks with like/dislike counts and a proportion bar (used for top and bottom tracks)
- `GenreBreakdownBars` — Like-percentage bars per genre with total vote counts

**Settings**
- `Settings` — Top-level view: header, instance switcher, instance details, link/QR, streaming, billing
- `InstanceDetailsCard` — Editable instance name, plus read-only city/status
- `ShareableLinkCard` — QR code image (with fallback icon) and copyable join link
- `StreamingIntegrationCard` — Connect/disconnect Spotify or YouTube Music, catalog/playlist checkbox selection, with an empty (not-connected) state
- `BillingPlanCard` — Plan picker (Starter/Growth/Enterprise) and payment status badge
- `PaymentMethodCard` — Card brand/last4/expiry with an "Update" action
- `InvoiceHistoryCard` — List of past invoices with amount/status, with an empty state

## Callback Props

| Callback | View(s) | Signature | Fires when |
|---|---|---|---|
| `onSelectInstance` | All | `(instanceId: string) => void` | Owner picks a different instance from the switcher |
| `onDismissAlert` | Dashboard | `(alertId: string) => void` | Owner dismisses an alert/notice |
| `onUpdateGenres` | Playback Rules | `(genres: string[]) => void` | Owner toggles a genre tag |
| `onUpdateBpmRange` | Playback Rules | `(bpmMin: number, bpmMax: number) => void` | Owner drags either BPM slider handle |
| `onUpdateEnergyRange` | Playback Rules | `(energyMin: number, energyMax: number) => void` | Owner drags either energy slider handle |
| `onUpdateGeofenceRadius` | Playback Rules | `(radiusMeters: number) => void` | Owner drags the geofence radius slider |
| `onAddBlacklistEntry` | Playback Rules | `(entry: { type: 'track' \| 'artist'; name: string; artist?: string }) => void` | Owner submits the add-to-blacklist form |
| `onRemoveBlacklistEntry` | Playback Rules | `(entryId: string) => void` | Owner removes a blacklist entry |
| `onUpdateInstanceDetails` | Settings | `(instanceId: string, updates: { name?: string }) => void` | Owner saves an edited instance name |
| `onConnectStreaming` | Settings | `(provider: 'spotify' \| 'youtube_music') => void` | Owner clicks Connect Spotify/YouTube Music |
| `onDisconnectStreaming` | Settings | `() => void` | Owner clicks Disconnect |
| `onUpdateConnectedCatalogs` | Settings | `(catalogIds: string[]) => void` | Owner checks/unchecks a catalog/playlist |
| `onChangePlan` | Settings | `(plan: 'starter' \| 'growth' \| 'enterprise') => void` | Owner clicks a different plan card |
| `onUpdatePaymentMethod` | Settings | `(method: PaymentMethod) => void` | Owner clicks Update on the payment method |

All callbacks are optional on their Props interfaces (`?.()` throughout the components), so components render safely without wiring in a preview context.
