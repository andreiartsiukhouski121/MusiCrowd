# MusicCrawd — Complete Implementation Instructions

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

## Testing

Each section includes a `tests.md` file with UI behavior test specs. These are **framework-agnostic** — adapt them to your testing setup.

**For each section:**
1. Read `product-plan/sections/[section-id]/tests.md`
2. Write tests for key user flows (success and failure paths)
3. Implement the feature to make tests pass
4. Refactor while keeping tests green

---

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

Visual direction: editorial/art-poster mood — black-and-white photography feel with a single bold red accent used sparingly.

## Implementation Sequence

1. **Design Tokens & Platform Admin Shell** — Set up design tokens and the Platform Admin application shell (wraps the Platform Admin and Playlist Engine sections)
2. **Client Panel Shell** — Set up the Client Panel application shell (wraps the Client Panel section)
3. **Platform Admin** — Manage client accounts and venue instances, billing, analytics (renders inside the Platform Admin shell)
4. **Client Panel** — Venue owner dashboard: dashboard, queue, playback rules, voting stats, settings (renders inside the Client Panel shell)
5. **Voting App** — Anonymous visitor voting experience (standalone, no shell)
6. **Playlist Engine** — Recommendation engine monitoring view (renders inside the Platform Admin shell)

---

# Milestone 1: Platform Admin Shell

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** None

## Goal

Set up the design tokens and the **Platform Admin** application shell — the persistent chrome that wraps the super-admin, platform-operator-facing sections (Platform Admin section, and Playlist Engine).

## What to Implement

### 1. Design Tokens

Configure your styling system with these tokens:

- See `product-plan/design-system/tokens.css` for CSS custom properties
- See `product-plan/design-system/tailwind-colors.md` for Tailwind configuration
- See `product-plan/design-system/fonts.md` for Google Fonts setup

### 2. Platform Admin Application Shell

Copy the shell components from `product-plan/shell/platform-admin/components/` to your project:

- `AppShell.tsx` — Main layout wrapper
- `MainNav.tsx` — Navigation component
- `UserMenu.tsx` — User menu with avatar

**Wire Up Navigation:**

Connect navigation to your routing:
- **Clients** (`/clients`) — List of client accounts (e.g. gym chains), each of which can own multiple venue instances. This is the default/home view on load.
- **Instances** (`/instances`) — All venue instances across every client, with status and quick access to each one's Client Panel
- **Analytics** (`/analytics`) — Cross-venue voting and engagement analytics, aggregated across all instances
- **Billing** (`/billing`) — Subscription plans, invoices, and payment status per client
- **Settings** (`/settings`) — Platform-level configuration and admin account

**User Menu:**

The user menu expects:
- User name
- Avatar URL (optional)
- Logout callback

**Which sections use this shell:** Platform Admin, Playlist Engine

## Files to Reference

- `product-plan/design-system/` — Design tokens
- `product-plan/shell/platform-admin/README.md` — Shell design intent
- `product-plan/shell/platform-admin/components/` — Shell React components

## Done When

- [ ] Design tokens are configured
- [ ] Shell renders with navigation
- [ ] Navigation links to correct routes
- [ ] User menu shows user info
- [ ] Responsive on mobile

---

# Milestone 2: Client Panel Shell

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 1 (Platform Admin Shell) complete — shells don't depend on each other functionally, but implementing them in sequence keeps the handoff simple

## Goal

Set up the **Client Panel** application shell — the persistent chrome that wraps the venue-owner-facing Client Panel section.

## What to Implement

### 1. Client Panel Application Shell

Copy the shell components from `product-plan/shell/client-panel/components/` to your project:

- `AppShell.tsx` — Main layout wrapper
- `MainNav.tsx` — Navigation component
- `UserMenu.tsx` — User menu with avatar

**Wire Up Navigation:**

Connect navigation to your routing:

- **Dashboard** (`/dashboard`) — Instance overview and status
- **Now Playing / Queue** (`/queue`) — Live playlist generated by the recommendation engine
- **Playback Rules** (`/rules`) — Genre, BPM/energy, blacklist, and geofence radius configuration
- **Voting Stats** (`/stats`) — Audience preference analytics, including the rolling 3-month voting history
- **Settings** (`/settings`) — Instance details, shareable link/QR code, account

Default/home view on load is Dashboard.

**User Menu:**

The user menu expects:
- User name
- Avatar URL (optional)
- Logout callback

**Which sections use this shell:** Client Panel

## Files to Reference

- `product-plan/shell/client-panel/README.md` — Shell design intent
- `product-plan/shell/client-panel/components/` — Shell React components

## Done When

- [ ] Shell renders with navigation
- [ ] Navigation links to correct routes
- [ ] User menu shows user info
- [ ] Responsive on mobile

---

# Milestone 3: Platform Admin

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 1 (Platform Admin Shell) complete

## Goal

Implement the Platform Admin feature — a super-admin area to create and manage client accounts and venue instances, with billing and cross-venue analytics.

## Overview

Platform Admin is the super-admin workspace for the MusicCrawd operator. It's where the operator manages client accounts (venue owners, including chains that own multiple locations), oversees every venue instance across all clients, tracks subscription billing and payments, and reviews cross-venue analytics.

**Key Functionality (shipped in this handoff):**
- View the list of client accounts, each showing subscription plan, payment status, instance count, and account status
- Create a new client account (name, contact email, plan) via a "New Client" action
- Edit an existing client's name and contact email
- Suspend or reactivate a client's access
- Delete a client account, gated behind a confirmation dialog
- See an at-a-glance "needs attention" count for clients with a payment problem or a suspended account
- Empty state for a fresh platform with zero clients

## Components Provided

Copy the section components from `product-plan/sections/platform-admin/components/`:

- `ClientsList` — Top-level Clients list screen (header, "New Client" action, table/card list, and modals)
- `ClientRow` / `ClientCard` — Desktop table row and mobile card for one client account
- `ClientActions` — Per-client actions dropdown (Edit / Suspend or Reactivate / Delete)
- `ClientFormModal` — Create/edit modal for name, contact email, and (create-only) plan
- `ConfirmDialog` — Reusable confirmation dialog, used here for delete

## Props Reference

Core data type (`ClientAccount`, from `types.ts`):

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | |
| `name` | `string` | |
| `contactEmail` | `string` | |
| `plan` | `'starter' \| 'growth' \| 'enterprise'` | |
| `paymentStatus` | `'paid' \| 'overdue' \| 'failed'` | Drives the payment badge and "needs attention" count |
| `nextPaymentDate` | `string` | |
| `instanceCount` | `number` | |
| `accountStatus` | `'active' \| 'suspended'` | Drives the status badge, "needs attention" count, and Suspend/Reactivate toggle |
| `createdAt` | `string` | |
| `notes` | `string` | Free-form admin notes (not currently rendered in the Clients list UI) |

`ClientsList` callback props:

| Callback | Triggered when |
|---|---|
| `onViewClient(clientId)` | Admin clicks a client row/card |
| `onCreateClient({ name, contactEmail, plan })` | Admin submits the "New Client" form |
| `onEditClient(clientId, { name?, contactEmail? })` | Admin saves the "Edit client" form |
| `onSuspendClient(clientId)` | Admin picks "Suspend" from the row actions menu |
| `onReactivateClient(clientId)` | Admin picks "Reactivate" from the row actions menu |
| `onDeleteClient(clientId)` | Admin confirms in the "Delete client account?" dialog |

## Expected User Flows

### Create a New Client
1. Admin clicks **"New Client"** in the Clients list header (or in the empty state)
2. The "New client" modal opens with Client name, Contact email, and a Plan picker (Starter / Growth / Enterprise)
3. Admin fills in name and email, picks a plan, clicks **"Create client"**
4. `onCreateClient` fires with `{ name, contactEmail, plan }`; modal closes
5. **Expected outcome:** the new client appears in the list (once you refresh data from your backend)

### Edit a Client
1. Admin opens a client row's actions menu and clicks **"Edit"**
2. The "Edit client" modal opens pre-filled with the current name/email (no plan field)
3. Admin updates fields and clicks **"Save changes"**
4. `onEditClient` fires with `(clientId, { name, contactEmail })`
5. **Expected outcome:** the client's row reflects the updated name/email

### Suspend/Reactivate a Client
1. Admin opens the actions menu on an active client and clicks **"Suspend"** → `onSuspendClient(clientId)` fires immediately, no confirmation
2. On a suspended client, the menu instead shows **"Reactivate"** → `onReactivateClient(clientId)` fires immediately
3. **Expected outcome:** the account-status badge flips between "Active" and "Suspended", and the "needs attention" count updates accordingly

### Delete a Client
1. Admin opens the actions menu and clicks **"Delete"**
2. A confirm dialog opens: **"Delete client account?"** with a warning that this is permanent and the client's instances will stop working
3. Admin clicks **"Delete client"** to confirm, or **"Cancel"**/close to back out
4. On confirm, `onDeleteClient(clientId)` fires
5. **Expected outcome:** the client is removed from the list

## Empty States

**No clients yet:** when the client list is empty, show the dashed-border empty panel ("No clients yet" / "Create your first client account to start onboarding a venue.") with its own "New Client" action — this is already built into `ClientsList`, just make sure you pass an empty `clients` array rather than suppressing the component.

## Not Yet Designed

The spec (`product/sections/platform-admin/spec.md`) describes additional views that do **not** have screen designs yet in this handoff — only the Clients list is provided:

- **Client detail page** — a unified page combining client info, an embedded list of that client's instances, and a billing block (current plan with change-plan control, payment status, next payment date, invoice/payment history, and a manual "suspend for non-payment" action)
- **Instances list** — a platform-wide table of every venue instance across all clients (name, owning client, online/offline status, active sessions, last-active time) with a quick link into that instance's Client Panel
- **Analytics** — platform-wide summary metrics, a top clients/instances by activity ranking, and time-series charts of votes/activity
- **Settings** — the admin's own profile plus platform-wide defaults (default geofence radius, default session duration) applied to new instances

The underlying data shapes for all of these (`Instance`, `Invoice`, `PlatformMetrics`, `ActivityLeader`, `ActivityPoint`) already exist in `types.ts` and sample values exist in `sample-data.json`, so the data contracts are ready — these views will need their own design pass before implementation, or can be scoped/built directly from the spec's "UI Requirements" section if the coding agent is asked to design as well as implement.

## Testing

See `product-plan/sections/platform-admin/tests.md` for UI behavior test specs.

## Files to Reference

- `product-plan/sections/platform-admin/README.md`
- `product-plan/sections/platform-admin/tests.md`
- `product-plan/sections/platform-admin/components/`
- `product-plan/sections/platform-admin/types.ts`
- `product-plan/sections/platform-admin/sample-data.json`
- `product-plan/sections/platform-admin/clients-list.png` (and other screenshot variants)

## Done When

- [ ] Components render with real data
- [ ] Empty state displays properly when no clients exist
- [ ] All callback props are wired to working functionality
- [ ] User can complete all expected flows end-to-end
- [ ] Matches the visual design (see screenshots)
- [ ] Responsive on mobile

---

# Milestone 4: Client Panel

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 2 (Client Panel Shell) complete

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

---

# Milestone 5: Voting App

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** None — this section is standalone and does not render inside either application shell

## Goal

Implement the Voting App feature — the anonymous, geo-gated visitor experience for joining a venue's session and liking/disliking the currently playing track. This renders as standalone full-screen pages, with NO application shell wrapper.

## Overview

The Voting App is what a venue's visitor sees on their own phone after scanning a QR code or opening a shareable link. On load, the app automatically checks the visitor's location against the venue's configured geofence — no manual "Join" tap. If they're inside the radius, they land straight on the voting screen for whatever track is currently playing, where they can like or dislike it and see a live tally. If they're outside the radius, they see a simple blocked message. If their session expires (4 hours) or they leave the geofence mid-session, they're dropped into a rejoin screen. There are no accounts, song requests, or queue browsing — this is a fully anonymous, single-purpose voting surface.

**Key Functionality:**
- Automatic geofence check on page load (no manual join action)
- Voting screen with current track (album art, title, artist) and a live like/dislike tally
- Vote can be switched between like and dislike at any time while the same track is playing
- Blocked screen for visitors outside the geofence, with no distance detail
- Rejoin screen for session expiry (4 hours) or leaving the geofence mid-session

## Components Provided

Copy the components from `product-plan/sections/voting-app/components/` to your project:

- `JoinScreen` — Venue-branded loading screen shown while the geofence check runs
- `LocationPulse` — Animated location-pulse icon used on the join screen
- `VotingScreen` — Main voting screen: track info, live tally, like/dislike buttons
- `AlbumArt` — Album art tile with a "LIVE" badge
- `VoteTallyBar` — Live like/dislike proportion bar and counts
- `VoteButtons` — Large, tap-friendly like/dislike buttons reflecting the current vote
- `BlockedScreen` — Simple blocking message for visitors outside the geofence
- `RejoinScreen` — Re-check/rejoin prompt for session expiry or leaving the geofence

## Props Reference

Key types (see `product-plan/sections/voting-app/types.ts`):
- `Venue { id, name, city }`
- `Session { id, status: 'active' | 'expired', joinedAt, expiresAt }`
- `Geofence { insideRadius, radiusMeters }`
- `VoteTally { likes, dislikes }`
- `Track { id, title, artist, albumArtUrl, genre, bpm, energyScore }`
- `VoteChoice = 'like' | 'dislike'`

| Callback | Component | Fires when |
|---|---|---|
| `onVote(choice: VoteChoice)` | `VotingScreen` | Visitor taps like or dislike, or switches their vote by tapping the other button |
| `onRejoin()` | `RejoinScreen` | Visitor taps "Rejoin" to re-check location and rejoin the session |

`JoinScreen` and `BlockedScreen` take only a `venue` prop and have no callbacks — they're informational states.

## Expected User Flows

**1. Join and Vote (happy path)**
1. Visitor opens the venue's link/QR code → `JoinScreen` renders with venue branding and a loading state
2. App automatically requests location and checks it against the venue's geofence — no manual tap
3. Geofence check passes → app transitions to `VotingScreen` showing the current track and live tally
4. Visitor taps like or dislike → `onVote` fires, the tapped button shows pressed state
5. Visitor changes their mind and taps the other button → vote switches cleanly (never both pressed)

**2. Outside Geofence**
1. Visitor opens the link while outside the venue → `JoinScreen` briefly shows the loading state
2. Geofence check fails (outside radius) → app transitions to `BlockedScreen`
3. `BlockedScreen` shows a simple message that they need to be at the venue — no distance/meters detail
4. Visitor gets closer and reopens the link → geofence check re-runs and can now succeed

**3. Session Expiry / Rejoin**
1. Visitor is actively voting on `VotingScreen` when their session hits the 4-hour expiry, or they physically leave the geofence
2. Voting UI is replaced by `RejoinScreen` with a message and a "Rejoin" action
3. Visitor taps "Rejoin" → `onRejoin()` fires, triggering a fresh geofence check
4. If the check passes, a new session starts and `VotingScreen` renders again with `myVote` reset to `null`; if it fails, they land on `BlockedScreen`

## Empty States

Not applicable in the traditional sense — instead, ensure the geofence-outside (`BlockedScreen`) and session-expired/left-geofence (`RejoinScreen`) states render correctly as described above. `VoteTallyBar` also has its own zero-vote empty state ("No votes yet — be the first") for a freshly-played track with no votes.

## Testing

See `product-plan/sections/voting-app/tests.md`.

## Files to Reference

- `product-plan/sections/voting-app/README.md`
- `product-plan/sections/voting-app/tests.md`
- `product-plan/sections/voting-app/components/`
- `product-plan/sections/voting-app/types.ts`
- `product-plan/sections/voting-app/sample-data.json`
- `product-plan/sections/voting-app/join-screen.png` (and `voting-screen.png`, `blocked-screen.png`, `rejoin-screen.png`)

## Done When

- [ ] Components render with real data
- [ ] Geofence check runs automatically on load, no manual join tap
- [ ] Vote can be switched between like/dislike while track plays
- [ ] Blocked and rejoin states render correctly
- [ ] All callback props are wired to working functionality
- [ ] Matches the visual design (see screenshots)
- [ ] Mobile-first, scales gracefully to tablet/desktop

---

# Milestone 6: Playlist Engine

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 1 (Platform Admin Shell) complete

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
