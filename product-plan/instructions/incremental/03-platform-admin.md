# Milestone 3: Platform Admin

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** Milestone 1 (Platform Admin Shell) complete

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
