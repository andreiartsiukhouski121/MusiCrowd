# Milestone 4: Client Panel

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 2 (Client Panel Shell) complete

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

Implement the Client Panel feature — the venue owner dashboard to configure an instance's genre/BPM/energy rules, blacklist, geofence radius, and view voting stats.

## Overview

Client Panel is where a venue owner monitors and configures a single instance's music experience: instance status and alerts, the live engine-driven queue, playback rules (genres, BPM/energy, blacklist, geofence radius), voting analytics, and account settings (streaming catalog connection and subscription billing). Accounts that manage more than one instance (e.g. a gym chain with several locations) switch between instances via an instance switcher that's present across every view in this section — switching updates all data shown to the newly selected instance.

**Key Functionality:**
- **Dashboard**: Instance status (online/offline, active sessions, geofence radius), current track, and dismissible alerts/notices
- **Now Playing / Queue**: View-only display of the current track and the upcoming, engine-ordered queue — no skip/remove/reorder controls
- **Playback Rules**: Genre multi-select, dual-handle BPM and energy range sliders, a searchable/removable blacklist of tracks or artists, and a geofence radius control — every control saves inline with no modal or explicit Save step
- **Voting Stats**: Vote trend and session volume charts over the rolling 3-month window, ranked top/bottom tracks, and a genre preference breakdown
- **Settings**: Editable instance details, shareable join link with QR code, streaming provider connect/disconnect with catalog/playlist selection, and full billing management (plan, payment method, invoice history)

## Components Provided

**Dashboard:** `Dashboard`, `InstanceStatusCard`, `CurrentTrackCard`, `AlertsList`

**Now Playing / Queue:** `NowPlaying`, `QueueTrackRow`

**Playback Rules:** `PlaybackRules`, `DualRangeSlider`, `BlacklistManager`

**Voting Stats:** `VotingStats`, `VoteTrendChart`, `SessionVolumeChart`, `TrackRankList`, `GenreBreakdownBars`

**Settings:** `Settings`, `InstanceDetailsCard`, `ShareableLinkCard`, `StreamingIntegrationCard`, `BillingPlanCard`, `PaymentMethodCard`, `InvoiceHistoryCard`

**Shared:** `InstanceSwitcher` — used by all five top-level views

## Props Reference

Each top-level view's props interface extends `InstanceSwitcherProps` (`instances`, `selectedInstanceId`, `onSelectInstance`). See `types.ts` for full definitions of `DashboardProps`, `NowPlayingProps`, `PlaybackRulesProps`, `VotingStatsProps`, and `SettingsProps`, plus every data entity (`Instance`, `Alert`, `Track`, `QueueTrack`, `PlaybackRule`, `BlacklistEntry`, `VotingStats`, `StreamingConnection`, `BillingInfo`, etc).

| Callback | View | Fires when |
|---|---|---|
| `onSelectInstance` | All | Owner picks a different instance from the switcher |
| `onDismissAlert` | Dashboard | Owner dismisses an alert/notice |
| `onUpdateGenres` | Playback Rules | Owner toggles a genre tag |
| `onUpdateBpmRange` | Playback Rules | Owner drags a BPM slider handle |
| `onUpdateEnergyRange` | Playback Rules | Owner drags an energy slider handle |
| `onUpdateGeofenceRadius` | Playback Rules | Owner drags the geofence radius slider |
| `onAddBlacklistEntry` | Playback Rules | Owner submits the add-to-blacklist form |
| `onRemoveBlacklistEntry` | Playback Rules | Owner removes a blacklist entry |
| `onUpdateInstanceDetails` | Settings | Owner saves an edited instance name |
| `onConnectStreaming` | Settings | Owner connects Spotify/YouTube Music |
| `onDisconnectStreaming` | Settings | Owner disconnects their streaming account |
| `onUpdateConnectedCatalogs` | Settings | Owner changes which catalogs/playlists feed the engine |
| `onChangePlan` | Settings | Owner changes their subscription plan |
| `onUpdatePaymentMethod` | Settings | Owner updates their payment method |

All callbacks are optional — components render safely even before they're wired up.

## Expected User Flows

**1. Switch Instances**
1. Owner opens any Client Panel view for an account with more than one instance.
2. Owner clicks the instance switcher and selects a different instance.
3. Expected: `onSelectInstance` fires with the new instance id; every view (status, queue, rules, stats, settings) re-renders with that instance's data once you update `selectedInstanceId`.

**2. Configure Playback Rules**
1. Owner opens Playback Rules for the selected instance.
2. Owner toggles genre tags, drags the BPM and energy range sliders, adjusts the geofence radius slider, and adds/removes blacklist entries.
3. Expected: each action fires its corresponding callback (`onUpdateGenres`, `onUpdateBpmRange`, `onUpdateEnergyRange`, `onUpdateGeofenceRadius`, `onAddBlacklistEntry`, `onRemoveBlacklistEntry`) immediately — no Save button, no modal.

**3. Review Voting Stats**
1. Owner opens Voting Stats for the selected instance.
2. Owner reviews the vote trend and session volume charts (hovering points for tooltips), the top/bottom track rankings, and the genre breakdown.
3. Expected: all data renders read-only; no callbacks are required for this view.

**4. Update Settings**
1. Owner opens Settings, edits the instance name, and saves it.
2. Owner connects (or disconnects) their Spotify/YouTube Music account and selects which catalogs feed the engine.
3. Owner reviews their current plan, switches to a different plan, and updates their payment method.
4. Expected: `onUpdateInstanceDetails`, `onConnectStreaming`/`onDisconnectStreaming`, `onUpdateConnectedCatalogs`, `onChangePlan`, and `onUpdatePaymentMethod` fire as each action is taken.

## Empty States

- Dashboard with no alerts (`AlertsList` with `alerts: []`) — shows "No alerts" / "Everything looks good for this instance."
- Playback Rules with no blacklist entries yet (`BlacklistManager` with `entries: []`) — shows "No blacklisted tracks or artists" and hides the search field
- Now Playing with an empty queue — shows "The queue is empty right now."
- No current track (instance offline) — shows "No track playing — instance is offline."
- Settings with no streaming account connected — shows connect-provider buttons
- Settings with no invoices — shows "No invoices yet."

## Testing

See `product-plan/sections/client-panel/tests.md`.

## Files to Reference

- `product-plan/sections/client-panel/README.md`
- `product-plan/sections/client-panel/tests.md`
- `product-plan/sections/client-panel/components/`
- `product-plan/sections/client-panel/types.ts`
- `product-plan/sections/client-panel/sample-data.json`
- `product-plan/sections/client-panel/dashboard.png` (and other screenshots)

## Done When

- [ ] All 5 views render with real data
- [ ] Instance switcher works across accounts with multiple instances
- [ ] Empty states display properly (no alerts, no blacklist entries)
- [ ] All callback props are wired to working functionality
- [ ] User can complete all expected flows end-to-end
- [ ] Matches the visual design (see screenshots)
- [ ] Responsive on mobile
