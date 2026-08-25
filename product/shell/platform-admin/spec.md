# Application Shell Specification: Platform Admin

## Overview
The shell wraps MusicCrawd's Platform Admin area — the super-admin workspace an operator uses to create and manage client accounts and their venue instances, oversee billing, and view cross-venue analytics. This is a distinct shell from the Client Panel (see `product/shell/client-panel/spec.md`) since Platform Admin serves the platform operator, not a venue owner. The visitor-facing Voting App remains standalone outside any shell.

## Navigation Structure
- Clients → List of client accounts (e.g. gym chains), each of which can own multiple venue instances
- Instances → All venue instances across every client, with status and quick access to each one's Client Panel
- Analytics → Cross-venue voting and engagement analytics, aggregated across all instances
- Billing → Subscription plans, invoices, and payment status per client
- Settings → Platform-level configuration and admin account

## User Menu
Located in the top-right of the header bar, identical placement to the Client Panel shell. Shows avatar, user name, and a logout action.

## Layout Pattern
Sidebar navigation: a persistent left sidebar lists the five nav items, with content rendering to its right. The header bar sits above both, holding the product name/logo (with a small "Admin" badge to distinguish it from the Client Panel) on the left and the user menu on the right.

## Responsive Behavior
- **Desktop:** Sidebar fixed open on the left, full-width content area.
- **Tablet:** Sidebar remains visible but narrower (icon + label or condensed width).
- **Mobile:** Sidebar collapses behind a hamburger menu in the header; opens as an overlay/drawer.

## Design Notes
- Default/home view on load is Clients — the top of the admin hierarchy (a client owns instances).
- Shares the same visual system as the Client Panel shell for brand consistency: `red` primary for the active nav item and key accents, `zinc` for text/icons/chrome, `stone` for backgrounds and borders. Headings in Playfair Display, body in Inter.
- The "Admin" badge next to the logo is the only visual cue distinguishing this shell from the Client Panel — everything else (spacing, typography, color usage) matches, per the style notes in `product/design-system/style-notes.md`.
- Red is used sparingly — e.g. the active nav item indicator — never as a large fill.
