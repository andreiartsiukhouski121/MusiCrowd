# Voting App

## Overview
The Voting App is the anonymous, geo-gated visitor experience for joining a venue's live voting session and liking/disliking the currently playing track. Visitors open a venue's shareable link/QR code, the app automatically checks their location against the venue's geofence, and — if inside — drops them straight into the voting screen for the current track. No accounts, song requests, or upcoming-queue browsing.

## User Flows
- Visitor opens the venue's shareable link/QR code, landing on a screen branded with the venue name while their location is checked
- The app automatically requests location permission and checks it against the venue's geofence radius on load — no manual "Join" tap required
- If inside the radius, the visitor is taken straight to the voting screen showing the currently playing track (album art, title, artist) and a live like/dislike tally
- Visitor taps a like or dislike button to vote on the current track, and can change their vote (tap the other button) until the track ends
- If outside the geofence radius, the visitor sees a simple blocked message telling them they need to be at the venue to vote
- If the visitor's session expires (4 hours) or they leave the geofence mid-session, the voting UI is replaced with a rejoin screen prompting them to check in again

## Design Decisions
- **Mobile-first layout**: All four screens are built full-screen and centered for a phone viewport first (most visitors scan a QR code on their phone), scaling gracefully to tablet/desktop.
- **Auto-triggered geofence check**: The join screen has no manual "Join" button — the geofence check runs automatically on load, with `JoinScreen` showing a branded loading state (`LocationPulse`) while it resolves.
- **Switchable like/dislike vote**: `VoteButtons` accepts a single `myVote` value (`'like' | 'dislike' | null`) rather than two independent booleans, so tapping the opposite button always cleanly switches the vote instead of allowing both to be active.
- **Simple blocking message, no distance detail**: `BlockedScreen` intentionally omits "you're 400m away" type detail — it only tells the visitor they need to be at the venue, per spec's "no distance detail" requirement.
- **Rejoin flow on session expiry**: Both session expiry (4 hours) and leaving the geofence mid-session are handled by the same `RejoinScreen` with a single re-check/join action, rather than distinct UIs for each cause.

## Data Shapes

**Entities:** Venue, Session, Geofence, VoteTally, Track

**From global entities:** Session, Vote, Track, Instance (referred to as Venue here) — see `product/data-shape/data-shape.md`

## Visual Reference
See `join-screen.png`, `voting-screen.png`, `blocked-screen.png`, `rejoin-screen.png` for the target UI design.

## Components Provided
- `JoinScreen` — Venue-branded loading screen shown while the automatic geofence check runs on page load.
- `LocationPulse` — Animated location-pulse icon used on the join screen while location is being checked.
- `VotingScreen` — Main voting screen: venue label, current track's album art/title/artist/genre/BPM/energy, live vote tally, and like/dislike buttons.
- `AlbumArt` — Album art tile with an optional "LIVE" badge for the currently playing track.
- `VoteTallyBar` — Live like/dislike proportion bar and counts, with a "no votes yet" empty state.
- `VoteButtons` — Large, tap-friendly like/dislike buttons; the pressed button reflects the visitor's current vote and can be switched at any time.
- `BlockedScreen` — Simple blocking message shown when the visitor is outside the venue's geofence, with no distance detail.
- `RejoinScreen` — Shown when the session expires or the visitor leaves the geofence mid-session; prompts a re-check/join action.

## Callback Props

| Callback | Component | Triggered when |
|---|---|---|
| `onVote(choice)` | `VotingScreen` | Visitor taps like or dislike (or taps the other button to switch their vote) |
| `onRejoin()` | `RejoinScreen` | Visitor taps "Rejoin" to re-check their location and rejoin the session |

`JoinScreen` and `BlockedScreen` have no callback props — they're purely informational/loading states with no visitor action to wire up.

## Note: Standalone (No Shell)

This section is configured as standalone (`shell: false` in spec.md) — it renders as its own top-level route(s), NOT wrapped in either of the product's application shells (Platform Admin or Client Panel). Implement it as independent full-screen mobile-first pages.
