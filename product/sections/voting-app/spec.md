# Voting App Specification

## Overview
The Voting App is the anonymous, geo-gated visitor experience for joining a venue's live voting session and liking/disliking the currently playing track. Visitors open a venue's shareable link/QR code, the app automatically checks their location against the venue's geofence, and — if inside — drops them straight into the voting screen for the current track. No accounts, song requests, or upcoming-queue browsing.

## User Flows
- Visitor opens the venue's shareable link/QR code, landing on a screen branded with the venue name while their location is checked
- The app automatically requests location permission and checks it against the venue's geofence radius on load — no manual "Join" tap required
- If inside the radius, the visitor is taken straight to the voting screen showing the currently playing track (album art, title, artist) and a live like/dislike tally
- Visitor taps a like or dislike button to vote on the current track, and can change their vote (tap the other button) until the track ends
- If outside the geofence radius, the visitor sees a simple blocked message telling them they need to be at the venue to vote
- If the visitor's session expires (4 hours) or they leave the geofence mid-session, the voting UI is replaced with a rejoin screen prompting them to check in again

## UI Requirements
- Join/landing screen: venue branding with a loading state while location is being checked, auto-triggered on page load
- Voting screen: current track's album art, title, artist, live like/dislike tally, and large tap-friendly like/dislike buttons
- Vote can be switched between like/dislike while the same track is playing; the pressed button reflects the visitor's current vote
- Outside-geofence state: a simple blocking message screen (no distance detail)
- Session-expired / left-geofence state: a rejoin screen with a re-check/join action, replacing the voting UI
- Mobile-first layout (most visitors scan on their phone), scaling gracefully to tablet/desktop

## Out of Scope
- Upcoming queue / "playing next" preview — visitors only see the current track
- Song requests
- Accounts, login, or vote history across sessions — fully anonymous

## Configuration
- shell: false
