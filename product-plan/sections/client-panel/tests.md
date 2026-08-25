# Client Panel — Test Specs

## Overview

These specs cover expected UI behavior for the five Client Panel views: Dashboard, Now Playing / Queue, Playback Rules, Voting Stats, and Settings. They focus on user-facing behavior and callback firing, not implementation details — write these against however you choose to test your integrated components (unit, integration, or e2e).

## User Flow Tests

### Dashboard

1. Given an account with a selected instance, the Dashboard renders the instance's status (Online/Offline badge), active session count, city, and geofence radius via `InstanceStatusCard`.
2. When the instance status is `online`, `CurrentTrackCard` shows the "LIVE" badge next to "Now playing" and displays the current track's title, artist, genre, BPM, energy %, and duration.
3. When the instance status is `offline` or `currentTrack` is `null`, `CurrentTrackCard` shows "No track playing — instance is offline." instead of track details, and no "LIVE" badge appears.
4. Alerts render in `AlertsList` with a severity icon (critical/warning use red, info uses neutral), the alert message, and a formatted date (e.g. "Aug 5").
5. Clicking the dismiss button (`aria-label="Dismiss alert"`, the `X` icon) on an alert calls `onDismissAlert` with that alert's `id`.

### Now Playing / Queue

1. The header reads "Now Playing / Queue".
2. When `currentTrack` is set, the now-playing hero shows title, artist, genre, BPM, energy %, and duration; the "LIVE" badge shows only when the selected instance is `online` AND `currentTrack` is non-null.
3. The "Up next" section header shows the queue count, e.g. "Up next (8)".
4. Queue tracks render in `queue[].position` order via `QueueTrackRow`, each showing position number, title, artist, genre, BPM, and duration.
5. No skip, remove, or reorder control is rendered anywhere in this view (view-only, per spec's Out of Scope).

### Playback Rules

1. Genre tags render for every entry in `genreOptions`; tags in `playbackRule.allowedGenres` render in the active/selected style (`aria-pressed="true"`).
2. Clicking a genre tag toggles it in local state immediately and calls `onUpdateGenres` with the full next array of allowed genres (not just the toggled genre).
3. The BPM `DualRangeSlider` initializes from `playbackRule.bpmMin`/`bpmMax`; dragging either handle calls `onUpdateBpmRange(min, max)` with both values, and the min handle cannot be dragged past (max - step) or vice versa.
4. The Energy `DualRangeSlider` behaves the same as BPM, scoped 0–100 with a `%` unit suffix, and calls `onUpdateEnergyRange(min, max)`.
5. The geofence radius slider (range 20–300, step 10) initializes from `playbackRule.geofenceRadiusMeters`, displays the live value in meters, and calls `onUpdateGeofenceRadius(radiusMeters)` on change.
6. Submitting the "Add to blacklist" form (with a non-empty name) calls `onAddBlacklistEntry` with `{ type, name, artist? }`; the "Add to blacklist" button is disabled when the name field is empty.
7. Clicking a blacklist entry's remove button (`aria-label="Remove {name} from blacklist"`) calls `onRemoveBlacklistEntry` with that entry's `id`.
8. Typing in the blacklist search field filters the visible list by name/artist (case-insensitive substring match) without affecting the underlying data.
9. All Playback Rules edits fire their callback immediately on change — there is no separate Save button or modal for any control on this view.

### Voting Stats

1. `VoteTrendChart` renders an SVG line chart with two series (likes, dislikes) plus a legend labeled "Likes" and "Dislikes"; hovering/touching the chart shows a tooltip with the hovered date's like/dislike counts.
2. `SessionVolumeChart` renders an SVG bar chart, one bar per `sessionVolume` entry; hovering or focusing a bar shows a tooltip with that date's session count.
3. `TrackRankList` renders `topTracks` and `bottomTracks` each as a ranked, numbered list showing title, artist, and like/dislike counts with a proportional bar.
4. `GenreBreakdownBars` renders one bar per genre showing the like percentage and total vote count.
5. Both charts render an `sr-only` data table (`<table>`) with the same data as an accessible fallback.

### Settings

1. Editing the instance name: clicking the pencil icon (`aria-label="Edit instance name"`) switches to an input; pressing Enter or clicking the check button (`aria-label="Save instance name"`) calls `onUpdateInstanceDetails(instanceId, { name })` only if the trimmed value changed, then exits edit mode.
2. `ShareableLinkCard` renders the QR code image (`alt="QR code to join {instance.name}"`) and the shareable link in a read-only input; clicking "Copy" copies the link to the clipboard and the button label changes to "Copied" for ~1.6s.
3. If the QR code image fails to load, a fallback `QrCode` icon renders instead of a broken image.
4. When `streamingConnection.connected` is `true`, `StreamingIntegrationCard` shows the provider label ("Spotify" or "YouTube Music"), account email, and a "Disconnect" button; clicking it calls `onDisconnectStreaming()`.
5. Each connected catalog renders as a checked checkbox with its name and track count; unchecking/checking one calls `onUpdateConnectedCatalogs` with the full next array of selected catalog ids.
6. When `streamingConnection.connected` is `false`, the card shows "No streaming account connected" and a "Connect Spotify" / "Connect YouTube Music" button per provider; clicking one calls `onConnectStreaming(provider)`.
7. `BillingPlanCard` renders three plan options (Starter $99/mo, Growth $149/mo, Enterprise $399/mo); the current plan shows a checkmark badge; clicking a different plan calls `onChangePlan(planId)`. The payment status badge shows "Paid", "Overdue", or "Payment failed" per `paymentStatus`.
8. `PaymentMethodCard` shows the card brand, last 4 digits, and expiry; clicking "Update" calls `onUpdatePaymentMethod(paymentMethod)`.
9. `InvoiceHistoryCard` renders each invoice with formatted date, plan name, amount, and a "Paid"/"Failed" status badge.

## Empty State Tests

1. **Dashboard, no alerts**: `AlertsList` with `alerts: []` renders "No alerts" / "Everything looks good for this instance." with a `ShieldCheck` icon, and no list rows or dismiss buttons.
2. **Playback Rules, no blacklist entries**: `BlacklistManager` with `entries: []` renders "No blacklisted tracks or artists" / "Add a track or artist above to exclude it from recommendations." and hides the search field (search only renders when `entries.length > 0`).
3. **Now Playing, empty queue**: `queue: []` renders "The queue is empty right now." instead of the queue list.
4. **Dashboard/Now Playing/Settings, no current track**: `currentTrack: null` renders "No track playing — instance is offline." in place of track details.
5. **Settings, no invoices**: `InvoiceHistoryCard` with `invoices: []` renders "No invoices yet."
6. **Settings, streaming not connected**: covered above in Settings flow test 6.

## Component Interaction Tests

1. `InstanceSwitcher` only renders when `instances.length > 1`; with a single instance, no switcher appears on any of the five views.
2. Selecting a different instance from `InstanceSwitcher` calls `onSelectInstance(instanceId)` and closes the dropdown; clicking outside the open dropdown also closes it without firing the callback.
3. Every view falls back to `instances[0]` if `selectedInstanceId` doesn't match any instance in `instances`.
4. `PlaybackRules` and `StreamingIntegrationCard` re-sync their local editable state (genres, geofence, blacklist, selected catalogs) whenever the incoming `playbackRule` / `connection.connectedCatalogs` prop changes (e.g. after switching instances).

## Edge Cases

1. Track/queue durations format as `M:SS` (e.g. 214 seconds → "3:34"), including zero-padding seconds under 10.
2. A track with `activeSessions` equal to 1 shows singular "active session" (not "sessions") on `InstanceStatusCard`.
3. Blacklist entries of `type: 'artist'` never show an artist sub-line value beyond "Artist"; `type: 'track'` entries show the `artist` field when present, else fall back to "Track".
4. `DualRangeSlider` prevents the min handle from exceeding `max - step` relative to the max handle, and vice versa, so the two handles can never cross or collide.
5. Chart components (`VoteTrendChart`, `SessionVolumeChart`) render nothing (return `null`) when passed an empty data array, rather than an empty/broken SVG.
6. `BlacklistManager`'s search returns a "No matches for &quot;{query}&quot;." message when the query matches zero entries but the list is non-empty.
7. Switching instances while a Playback Rules edit is in progress (e.g. mid-drag) should not carry over the previous instance's unsaved local state.

## Accessibility Checks

1. All icon-only buttons have an `aria-label` (dismiss alert, edit/save instance name, remove blacklist entry).
2. Range sliders (BPM, energy, geofence) expose `aria-label`s distinguishing minimum/maximum handles.
3. Toggled genre tags expose `aria-pressed` reflecting selection state.
4. Chart SVGs expose `role="img"` and a descriptive `aria-label`, plus an `sr-only` `<table>` fallback with the same data for screen reader users.
5. All text and interactive elements remain legible and sufficiently contrasted in both light and dark mode (`dark:` variants throughout).
6. Focus is visible/reachable on interactive bar chart elements (`SessionVolumeChart` bars are focusable via `tabIndex={0}` and respond to `onFocus`/`onBlur` the same as hover).

## Sample Test Data

Use `sample-data.json` in this directory as the baseline fixture. It includes:
- 3 instances (`inst-pulse-downtown` online with alerts, `inst-pulse-uptown` online with **no alerts** — use for the empty-alerts case, `inst-pulse-eastside` offline with a critical alert)
- A populated `playbackRule.blacklist` (3 entries) — to test the **empty blacklist** case, pass `blacklist: []`
- A full `votingStats` object with 14 days of `voteTrend`/`sessionVolume`, 5 `topTracks`, 5 `bottomTracks`, and a 5-genre `genreBreakdown`
- A connected `streamingConnection` (Spotify, 2 catalogs) — to test the **not-connected** case, pass `connected: false`
- A `billing` object on the Growth plan with 6 invoices (5 paid, 1 failed) — to test the **no invoices** case, pass `invoices: []`
