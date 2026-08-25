# Milestone 5: Voting App

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** None — this section is standalone and does not render inside either application shell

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
