# Platform Admin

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

## Design Decisions
- **Responsive table/card pattern**: `ClientRow` renders a desktop `<table>` row (shown at `md:` and above); `ClientCard` renders an equivalent stacked card for mobile. Both are driven by the same `ClientRow.tsx` file and the same interaction props, so behavior stays in sync across breakpoints.
- **Empty state**: When `clients` is an empty array, `ClientsList` swaps the table for a centered dashed-border panel ("No clients yet") with its own "New Client" call to action, rather than rendering a zero-row table.
- **Inline create/edit modal**: `ClientFormModal` handles both "create" and "edit" via a `mode` prop. The plan picker (Starter / Growth / Enterprise) only appears in create mode — editing only touches name and contact email, matching the callback split in `types.ts` (`onCreateClient` takes `plan`, `onEditClient` does not).
- **Confirm dialog for destructive actions**: Delete is gated behind a `ConfirmDialog` ("Delete client account?"); suspend/reactivate fire immediately from the row-level actions menu since they're reversible.
- **Row-level actions menu**: Edit / Suspend-or-Reactivate / Delete live behind a single kebab (`MoreHorizontal`) menu per row (`ClientActions`), toggling label/icon between "Suspend" and "Reactivate" based on `accountStatus`.
- **"Needs attention" summary**: The list header surfaces a count of clients with a non-`paid` payment status or a `suspended` account status, so the admin can triage at a glance without scanning every row.

### Not Yet Designed
Only the **Clients list** view (create/edit/suspend/reactivate/delete a client account) has screen designs built so far. The spec also describes a **client detail page** (client info + embedded instances list + billing block with plan changes and invoice history), a platform-wide **Instances list**, **Analytics** (metrics, activity leaderboard, time-series charts), and **Settings** (admin profile + platform-wide defaults) — none of these have components yet. The `types.ts` already defines the underlying data shapes for all of them (`Instance`, `Invoice`, `PlatformMetrics`, `ActivityLeader`, `ActivityPoint`) so the data contracts are ready, but the UI for those views needs its own design pass before (or during) implementation.

## Data Shapes

**Entities:** ClientAccount, Instance, Invoice, PlatformMetrics, ActivityLeader, ActivityPoint

**From global entities:** ClientAccount, Instance (also defined in product/data-shape/data-shape.md)

## Visual Reference
See `clients-list.png` (and `clients-list-dark.png`, `clients-list-mobile.png`, `clients-list-tablet.png`, `clients-list-empty.png`) for the target UI design.

## Components Provided
- `ClientsList` — Top-level Clients list screen: header with account count and "needs attention" summary, "New Client" action, the table/card list, and the create/edit/delete modals.
- `ClientRow` / `ClientCard` — Desktop table row and mobile card for a single client account, showing name, contact email, plan, payment status, instance count, account status, and the actions menu.
- `ClientActions` — Kebab-menu dropdown of per-client row actions (Edit, Suspend/Reactivate, Delete).
- `ClientFormModal` — Create/edit modal for a client's name, contact email, and (create-only) subscription plan.
- `ConfirmDialog` — Generic confirmation dialog used here for the destructive "delete client" action.

## Callback Props

From `ClientsListProps` in `types.ts`:

| Callback | Triggered when |
|---|---|
| `onViewClient(clientId)` | Admin clicks a client row/card to open its detail page |
| `onCreateClient({ name, contactEmail, plan })` | Admin submits the "New Client" form (create mode) |
| `onEditClient(clientId, { name?, contactEmail? })` | Admin saves edits to a client's name/contact info (edit mode) |
| `onSuspendClient(clientId)` | Admin chooses "Suspend" from a client's actions menu |
| `onReactivateClient(clientId)` | Admin chooses "Reactivate" from a suspended client's actions menu |
| `onDeleteClient(clientId)` | Admin confirms deletion in the "Delete client account?" dialog |
