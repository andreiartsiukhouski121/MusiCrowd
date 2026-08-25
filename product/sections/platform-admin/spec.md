# Platform Admin Specification

## Overview
Platform Admin is the super-admin workspace for the MusicCrawd operator. It's where the operator manages client accounts (venue owners, including chains that own multiple locations), oversees every venue instance across all clients, tracks subscription billing and payments, and reviews cross-venue analytics.

## User Flows
- Admin views the list of client accounts, each showing its subscription plan, payment status, and instance count
- Admin creates a new client account and edits an existing client's details (name, contact info)
- Admin suspends/blocks a client's access, or deletes a client account entirely
- Admin clicks into a client to view its unified detail page: client info, its list of venue instances, and its billing block (plan, payment status, next payment date, invoice history) together on one screen
- Admin changes a client's subscription plan from the client detail page
- Admin manually suspends a client for non-payment
- Admin views the Instances list — every venue instance across all clients, with online/offline status and current activity — and jumps directly to an instance's Client Panel for support
- Admin views Analytics — overall platform metrics (clients, instances, active sessions, votes), a top clients/instances by activity ranking, and time-series charts of platform activity
- Admin views Settings — their own admin account/profile plus platform-wide defaults (e.g. default geofence radius, default session duration) applied to new instances

## UI Requirements
- Clients: a table/list view (name, plan, payment status, instance count, account status) with row actions for edit, suspend/block, and delete, plus a "New Client" action
- Client detail: a single page combining client info, an embedded list of that client's instances, and a billing section (current plan with a change-plan control, payment status, next payment date, invoice/payment history, and a manual "suspend for non-payment" action)
- Instances: a table/list view across all clients showing venue name, owning client, online/offline status, active session count, and last-active time, with a quick link to open that instance's Client Panel
- Billing is reached primarily through each client's detail page (there's no separate top-level Billing list beyond what's on the client detail page)
- Analytics: platform-wide summary metrics, a top clients/instances by activity ranking, and time-series charts of votes/activity over time
- Settings: admin profile fields, plus a section for platform-wide defaults (default geofence radius, default session duration) that pre-fill new instances
- Empty states: a client with zero instances yet, and a client with no invoice/payment history yet (e.g. a brand-new account)

## Out of Scope
- Managing other admin accounts / multi-admin roles (single super-admin only, for now)
- Payment provider integration details (Stripe, etc.) — this is a backend/implementation decision, not a UI concern

## Configuration
- shell: platform-admin
