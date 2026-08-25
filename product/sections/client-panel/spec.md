# Client Panel Specification

## Overview
Client Panel is the venue owner's dashboard for monitoring and configuring a single instance's music experience. Owners can review instance status and alerts, watch the live recommendation-engine-driven queue, tune playback rules (genres, BPM/energy, blacklist, geofence radius), analyze voting stats, and manage instance settings — including the streaming catalog connection and their own subscription billing. Accounts managing more than one instance (e.g. a gym chain) can switch between instances from within the section.

## User Flows
- Owner switches between instances via an instance switcher (for accounts managing multiple venues), which updates every view to reflect the selected instance
- Owner opens the Dashboard to see instance status (online/offline, active sessions, current track) and any alerts/notices (e.g. a geofence issue or no tracks matching the current rules)
- Owner opens Now Playing / Queue to view the current track and the upcoming queue (view-only — the recommendation engine drives ordering, no manual skip/remove controls)
- Owner opens Playback Rules to configure allowed genres, BPM/energy range, a blacklist of tracks/artists, and the geofence radius, with changes saving inline
- Owner opens Voting Stats to review the vote trend over the rolling 3-month window, top/bottom-voted tracks, a genre/energy preference breakdown, and session volume over time
- Owner opens Settings to view/edit instance details, get the shareable link/QR code, connect or disconnect their Spotify/YouTube Music account and choose which catalogs/playlists feed the engine, and manage billing (current plan, payment method, invoice history)

## UI Requirements
- Instance switcher (e.g. in the header) for accounts with more than one instance; switching updates all views to the selected instance
- Dashboard uses a card-based layout for instance status and alerts/notices
- Now Playing / Queue is view-only: shows the current track and an ordered upcoming queue, with no skip/remove/reorder controls
- Playback Rules: genre multi-select (checkboxes/tags), dual-handle range sliders for BPM and energy, a searchable blacklist shown as a removable list, and a geofence radius control; all edits save inline, no modal
- Voting Stats: line/bar charts for vote trend and session volume over time, plus lists for top/bottom tracks and genre/energy breakdown
- Settings: instance details form, shareable link with QR code, a streaming integration panel (connection status, connect/disconnect, catalog/playlist selection), and a full billing panel (plan with change-plan control, payment method management, invoice history)
- Empty states: an instance with no alerts, and an instance with no blacklist entries yet

## Out of Scope
- Manual queue control (skip, remove, or reorder tracks) — the recommendation engine drives the queue entirely
- Team/multi-user management (inviting teammates, role permissions) — single owner account only, for now
- Payment provider integration details (Stripe, etc.) — a backend/implementation decision, not a UI concern

## Configuration
- shell: client-panel
