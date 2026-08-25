# Playlist Engine Specification

## Overview
Playlist Engine is a read-only, internal monitoring view for the platform operator to observe how the recommendation engine is behaving across all venue instances. It surfaces each instance's streaming catalog sync health and, per instance, a live breakdown of why the current queue is ordered the way it is.

## User Flows
- Operator opens the Playlist Engine overview to see every instance's engine health at a glance: catalog sync status, current queue size, and engine status (active / idle / offline)
- Operator selects an instance from the overview to open its engine detail view
- Operator reviews the instance's catalog sync panel (provider, sync status, last synced time, track count, and any sync error)
- Operator reviews the instance's current queue, where each track shows its computed score and the breakdown behind it (live vote weight, rolling 3-month history weight, rule-fit weight)
- Operator navigates back to the overview to check another instance

## UI Requirements
- Overview: a list/table of instances, each row showing a catalog sync status badge, queue size, and engine status badge
- Clicking an instance row opens its detail view
- Detail view header identifies the instance (name, client, city) with a way back to the overview
- Detail view: a catalog sync card showing provider, sync status, last synced time, track count, and error message when sync status is "error"
- Detail view: the current queue as an ordered list, current track clearly highlighted, each track showing its overall score and a visual breakdown of its vote weight, history weight, and rule-fit weight
- Purely observability — no controls anywhere in this view to alter engine behavior, edit rules, or manage the queue
- Empty states: an instance with an empty queue, and a catalog sync in an error state

## Out of Scope
- Editing playback rules (genres, BPM/energy, blacklist, geofence) — stays in Client Panel
- Manual queue control (skip, remove, reorder) — this view is read-only, consistent with Client Panel's Now Playing/Queue
- Streaming account connect/disconnect and catalog selection — stays in Client Panel Settings
- Re-rank event history/timeline and history-weighting controls — not included in this view

## Configuration
- shell: platform-admin
