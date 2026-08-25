# Platform Admin — Test Specs

## Overview
These are framework-agnostic UI behavior specs for the Platform Admin "Clients" list — the only screen design shipped in this handoff. They cover rendering the client list, creating a client, editing a client, suspending/reactivating a client, deleting a client, the empty state, and edge cases. Exact labels are taken from the shipped components (`ClientsList.tsx`, `ClientRow.tsx`, `ClientActions.tsx`, `ClientFormModal.tsx`, `ConfirmDialog.tsx`).

Write these as component/integration tests against whatever test runner your stack uses (e.g. Vitest + React Testing Library, Jest, Playwright component tests). Treat each "Given/When/Then" as one test case.

---

## User Flow Tests

### Create a new client — success path
- **Given** the Clients list is rendered with `onCreateClient` wired up
- **When** the admin clicks the **"New Client"** button in the header
- **Then** a modal titled **"New client"** opens, with fields **"Client name"**, **"Contact email"**, and a **"Plan"** picker (**Starter** / **Growth** / **Enterprise**, `Starter` selected by default)
- **When** the admin fills in a name and a contact email, selects a plan, and clicks **"Create client"**
- **Then** `onCreateClient` is called once with `{ name, contactEmail, plan }` (name/email trimmed of surrounding whitespace) and the modal closes

### Create a new client — failure / validation path
- **Given** the "New client" modal is open
- **When** the "Client name" or "Contact email" field is empty (or only whitespace)
- **Then** the **"Create client"** submit button is disabled (`disabled`, reduced opacity, `cursor-not-allowed`) and `onCreateClient` is not called
- **When** the admin clicks the **X** close button, clicks outside the modal (on the overlay), or presses **Escape**
- **Then** the modal closes via `onCancel` and `onCreateClient` is never called

### Edit an existing client — success path
- **Given** a client row/card is rendered
- **When** the admin opens the row's actions menu (kebab / **"Client actions"** button) and clicks **"Edit"**
- **Then** a modal titled **"Edit client"** opens, pre-filled with that client's current name and contact email, and **no plan picker is shown**
- **When** the admin changes the name and/or email and clicks **"Save changes"**
- **Then** `onEditClient` is called once with `(clientId, { name, contactEmail })` and the modal closes

### Edit an existing client — failure / validation path
- **Given** the "Edit client" modal is open
- **When** the admin clears the name or email field entirely
- **Then** **"Save changes"** is disabled and `onEditClient` is not called
- **When** the admin cancels (X, overlay click, or Escape)
- **Then** the modal closes and `onEditClient` is never called, and the original client data is unchanged in the list

### Suspend a client
- **Given** a client row with `accountStatus: 'active'`
- **When** the admin opens the actions menu and clicks **"Suspend"**
- **Then** `onSuspendClient(clientId)` is called immediately (no confirmation dialog) and the menu closes

### Reactivate a client
- **Given** a client row with `accountStatus: 'suspended'`
- **Then** the actions menu shows **"Reactivate"** instead of **"Suspend"**
- **When** the admin clicks **"Reactivate"**
- **Then** `onReactivateClient(clientId)` is called immediately and the menu closes

### Delete a client — success path (with confirm dialog)
- **Given** a client row is rendered
- **When** the admin opens the actions menu and clicks **"Delete"**
- **Then** a `ConfirmDialog` opens titled **"Delete client account?"**, with description text referencing the client by name (e.g. "This permanently removes {name} and cannot be undone. Their instances will stop working immediately.") and a confirm button labeled **"Delete client"**
- **When** the admin clicks **"Delete client"**
- **Then** `onDeleteClient(clientId)` is called once and the dialog closes

### Delete a client — cancel path
- **Given** the "Delete client account?" confirm dialog is open
- **When** the admin clicks **"Cancel"**, clicks the **X**, clicks the overlay, or presses **Escape**
- **Then** the dialog closes, `onDeleteClient` is never called, and the client remains in the list

### View a client
- **Given** a client row/card is rendered
- **When** the admin clicks the client's name/avatar area (not the actions menu)
- **Then** `onViewClient(clientId)` is called once

---

## Empty State Tests

### No clients
- **Given** `clients` is an empty array
- **Then** the table/card list is not rendered; instead a dashed-border empty-state panel is shown with a building icon, the text **"No clients yet"**, helper copy **"Create your first client account to start onboarding a venue."**, and its own **"New Client"** button
- **When** the admin clicks the empty-state **"New Client"** button
- **Then** the "New client" create modal opens (same as the header button)
- **Then** no "needs attention" summary is shown in the header (count is 0/omitted)

---

## Component Interaction Tests

- **Given** the Clients list is rendered with 1+ clients
- **Then** the header shows the account count as **"{n} account"** (singular) or **"{n} accounts"** (plural)
- **Given** at least one client has `paymentStatus !== 'paid'` or `accountStatus === 'suspended'`
- **Then** the header shows a **"{n} need(s) attention"** badge with an alert-triangle icon, where `n` is the count of such clients
- **Given** a client's actions menu is open
- **When** the admin clicks anywhere outside the menu
- **Then** the menu closes without firing any callback
- **Given** two different client rows each have their actions menu available
- **When** the admin opens client A's menu, then opens client B's menu
- **Then** client A's menu closes and only client B's menu remains open (only one open at a time)
- **Given** the viewport is at or above the `md` breakpoint
- **Then** the table (`ClientRow`) is visible and the mobile card list (`ClientCard`) is hidden
- **Given** the viewport is below the `md` breakpoint
- **Then** the mobile card list (`ClientCard`) is visible and the table is hidden

---

## Edge Cases

### Long client names
- **Given** a client with a very long name (e.g. "Really Extremely Long Multi-Word Venue Chain Holdings International LLC")
- **Then** the name truncates with ellipsis (`truncate`) rather than wrapping and breaking the row/card layout; the contact email below it also truncates independently

### Many clients
- **Given** a large list of clients (e.g. 50+)
- **Then** all rows render inside the scrollable list container without layout breakage, and the header count reflects the full total (e.g. "50 accounts")

### Attention-needed badge — payment overdue
- **Given** a client with `paymentStatus: 'overdue'`
- **Then** its payment badge renders as a red/problem-styled pill reading **"Overdue"** (with a small red dot), and this client counts toward the header's "needs attention" total

### Attention-needed badge — payment failed
- **Given** a client with `paymentStatus: 'failed'`
- **Then** its payment badge renders as a red/problem-styled pill reading **"Failed"**, and this client counts toward "needs attention"

### Attention-needed badge — account suspended
- **Given** a client with `accountStatus: 'suspended'`
- **Then** its account-status badge renders as a red/problem-styled pill reading **"Suspended"** (instead of the neutral "Active" pill), and this client counts toward "needs attention" regardless of its payment status

### Zero instances
- **Given** a client with `instanceCount: 0`
- **Then** the instance count column/line displays `0` (mono-font on desktop) without error, and on mobile the summary line correctly pluralizes to "0 instances"

### Paid + active client (baseline, no attention needed)
- **Given** a client with `paymentStatus: 'paid'` and `accountStatus: 'active'`
- **Then** both badges render in the neutral (non-red) style, and this client does not count toward "needs attention"

---

## Accessibility Checks

- The client-actions trigger button has `aria-haspopup="menu"`, `aria-expanded` reflecting open state, and an `aria-label="Client actions"`
- The open actions dropdown has `role="menu"` with each item as `role="menuitem"`
- `ClientFormModal` renders with `role="dialog"` and `aria-modal="true"`; `ConfirmDialog` renders with `role="alertdialog"` and `aria-modal="true"`
- Both modal/dialog components close on **Escape** keydown
- The modal/dialog close ("X") buttons have an `aria-label="Close"`
- Form inputs ("Client name", "Contact email") have associated `<label htmlFor>` elements
- Interactive elements (buttons) are reachable and operable via keyboard (native `<button>` elements are used throughout, no non-semantic clickable `<div>`s for actions)
- Color is never the sole indicator of status — badges pair color with text ("Overdue", "Failed", "Suspended", "Active") and the "needs attention" indicator pairs color with an icon and text count

---

## Sample Test Data

Use fixtures drawn from `sample-data.json`, e.g.:

```json
{
  "id": "client-ironclad",
  "name": "Ironclad Gyms",
  "contactEmail": "billing@ironcladgyms.com",
  "plan": "growth",
  "paymentStatus": "overdue",
  "nextPaymentDate": "2026-07-20",
  "instanceCount": 2,
  "accountStatus": "active",
  "createdAt": "2025-09-22",
  "notes": "Payment failed on the 7/20 renewal — card expired. Reached out to billing contact on 7/22, awaiting updated card details before the account is auto-suspended."
}
```

```json
{
  "id": "client-brew",
  "name": "Brew & Barbell",
  "contactEmail": "owner@brewandbarbell.com",
  "plan": "starter",
  "paymentStatus": "failed",
  "nextPaymentDate": "2026-07-05",
  "instanceCount": 1,
  "accountStatus": "suspended",
  "createdAt": "2025-12-18",
  "notes": "Suspended 2026-07-08 after two consecutive failed charges. Instance is offline until payment is resolved."
}
```

```json
{
  "id": "client-nova",
  "name": "Nova Coworking Lounge",
  "contactEmail": "front-desk@novacoworking.com",
  "plan": "starter",
  "paymentStatus": "paid",
  "nextPaymentDate": "2026-08-19",
  "instanceCount": 0,
  "accountStatus": "active",
  "createdAt": "2026-07-19",
  "notes": ""
}
```

For the empty-state test, use `clients: []`. For the "many clients" edge case, duplicate/generate additional entries following this same `ClientAccount` shape (see `types.ts`).
