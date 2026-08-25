# Voting App — Tests

## Overview
The Voting App has four screens driven by a single underlying state machine: **joining** (geofence check in progress) → **voting** (inside geofence, active session) → **blocked** (outside geofence) → **rejoin** (session expired or left geofence mid-session). These tests cover the user-facing behavior of each screen and the transitions between them. There is no list-based "empty state" in this section — the closest equivalents are the geofence inside/outside states and the session-expiry rejoin state, covered below.

## User Flow Tests
1. Visitor opens the venue link → `JoinScreen` renders immediately with venue name and "Checking your location…" while the geofence check runs.
2. Geofence check resolves inside the radius → app transitions from `JoinScreen` to `VotingScreen` showing the current track and tally, with no manual "Join" tap required.
3. Visitor taps like on `VotingScreen` → `onVote('like')` fires, and the like button reflects the pressed state.
4. Visitor taps dislike after having liked → `onVote('dislike')` fires, the dislike button becomes pressed, and the like button returns to unpressed (vote switched, not added).
5. Geofence check resolves outside the radius → app transitions from `JoinScreen` directly to `BlockedScreen` (voting screen is never shown).
6. Session expires (4 hours) or visitor leaves the geofence while on `VotingScreen` → voting UI is replaced by `RejoinScreen`.
7. Visitor taps "Rejoin" on `RejoinScreen` → `onRejoin()` fires, re-running the geofence check (back to `JoinScreen` or directly to `VotingScreen`/`BlockedScreen` depending on result).

## State Transition Tests
- **Geofence: outside → inside**: Visitor starts outside (`BlockedScreen`), moves into the radius, retries (via rejoin/reload) → transitions to `VotingScreen`.
- **Geofence: inside → outside (mid-session)**: Visitor is actively voting and leaves the radius → `VotingScreen` is replaced by `RejoinScreen`, not `BlockedScreen` (mid-session exit uses the rejoin flow, not the initial block message).
- **Session: active → expired**: `session.status` flips from `'active'` to `'expired'` after 4 hours → `VotingScreen` is replaced by `RejoinScreen`, current vote state is discarded.
- **Session: expired → active (rejoin)**: Visitor taps "Rejoin" and the geofence check passes → a new session begins and `VotingScreen` renders with `myVote` reset to `null`.

## Component Interaction Tests
- `VotingScreen` renders the current track's album art (`AlbumArt`), title, artist, genre tag, BPM, and energy score from the `track` prop.
- `VotingScreen` renders `VoteTallyBar` with correct like/dislike counts and proportion from the `voteTally` prop.
- `VoteTallyBar` shows "No votes yet — be the first" when `voteTally.likes + voteTally.dislikes === 0`.
- `VoteButtons`: tapping like calls `onVote('like')`; tapping dislike calls `onVote('dislike')`.
- `VoteButtons`: `aria-pressed` on the like button is `true` only when `myVote === 'like'`; same for dislike and `myVote === 'dislike'`.
- `VoteButtons`: when `myVote` is `null` (fresh track, no vote yet), neither button is in the pressed state.
- `BlockedScreen` renders the venue name and city, with no distance/meters detail anywhere in the copy.
- `RejoinScreen` renders a "Rejoin" button that calls `onRejoin()` when tapped.
- `JoinScreen` renders the venue name and a loading indicator (`LocationPulse`), with no interactive elements.

## Edge Cases
- **Vote switching mid-track**: Visitor likes, then dislikes, then likes again while the same track is still playing — each tap should cleanly switch `myVote`, never leave both buttons pressed.
- **Track changes while voting**: The currently playing track changes underneath an active session — `VotingScreen` should render the new track's album art/title/artist and a fresh `voteTally`, and `myVote` should reset to `null` for the new track (a vote on the previous track doesn't carry over).
- **Zero votes on a new track**: `voteTally` is `{ likes: 0, dislikes: 0 }` right after a track change — `VoteTallyBar` shows the empty-tally message rather than a 0%/0% bar.
- **Very long track/artist names**: Long titles (e.g. "The Sound of a Thousand Sunsets (Extended Midnight Rework)") should wrap/truncate gracefully within the `max-w-sm` card without breaking layout.
- **Repeated rapid taps**: Rapidly tapping the same vote button repeatedly should not double-fire or toggle the vote off — the choice is idempotent (tapping "like" while already liked stays liked).
- **Geofence flicker**: Location readings fluctuating near the radius boundary should not rapidly flip the visitor between `VotingScreen` and `RejoinScreen`/`BlockedScreen` — treat this as an implementation concern for the integrator (e.g. debouncing), not a component-level test, but worth flagging in QA.

## Accessibility Checks
- Like and dislike buttons meet a minimum 44x44px tap target on mobile (like button is `h-20 w-20`, dislike is `h-16 w-16` at default sizing — both exceed the minimum).
- Vote buttons expose `aria-pressed` reflecting current vote state for assistive tech.
- Sufficient color contrast for text and icons against `stone-50`/`stone-950` backgrounds in both light and dark mode.
- The "Rejoin" call-to-action button is large enough and has clear focus/active states for one-handed mobile use.
- Loading state (`JoinScreen`) communicates status via visible text ("Checking your location…"), not solely via the animated pulse icon.

## Sample Test Data
Use `sample-data.json` as the baseline fixture:
- `venue`: `{ id: "inst-pulse-downtown", name: "Pulse Fitness — Downtown", city: "Austin, TX" }`
- `session`: `{ id: "sess-8f2a1c", status: "active", joinedAt, expiresAt }` — flip `status` to `"expired"` to exercise the rejoin transition
- `geofence`: `{ insideRadius: true, radiusMeters: 100 }` — flip `insideRadius` to `false` to exercise the blocked transition
- `currentTrack`: `"Golden Hour"` by `"Solstice Parade"` with a populated `voteTally` (`{ likes: 412, dislikes: 18 }`)
- `sampleTracks`: includes a zero-vote track (`trk-103`, "Overdrive") for the empty-tally case, and a long-title track (`trk-104`, "The Sound of a Thousand Sunsets (Extended Midnight Rework)") for the long-name layout case
- `myVote`: `null` by default — set to `"like"` or `"dislike"` to test the pressed-button states
