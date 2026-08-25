# Platform Admin Shell

## Design Intent
Wraps MusicCrawd's Platform Admin area — the super-admin workspace a platform operator uses to create and manage client accounts and their venue instances, oversee billing, and view cross-venue analytics. This is a distinct shell from the Client Panel (which serves venue owners); the visitor-facing Voting App remains standalone outside any shell.

The shell shares the same visual system as the Client Panel shell for brand consistency: `red` as the primary accent (used sparingly, e.g. the active nav indicator — never as a large fill), `zinc` for text/icons/chrome, `stone` for backgrounds and borders. Headings use Playfair Display, body text uses Inter. The "Admin" badge next to the logo is the only visual cue distinguishing this shell from the Client Panel — everything else matches.

## Navigation Structure
A persistent left sidebar lists five nav items:
- **Clients** — List of client accounts (e.g. gym chains), each of which can own multiple venue instances
- **Instances** — All venue instances across every client, with status and quick access to each one's Client Panel
- **Analytics** — Cross-venue voting and engagement analytics, aggregated across all instances
- **Billing** — Subscription plans, invoices, and payment status per client
- **Settings** — Platform-level configuration and admin account

The default/home view on load is Clients — the top of the admin hierarchy (a client owns instances).

## User Menu
Located in the top-right of the header bar (identical placement to the Client Panel shell). Shows the user's avatar (or initials fallback), name, and a logout action via a dropdown.

## Layout Pattern
Sidebar navigation pattern: a persistent left sidebar holds the five nav items, with page content rendering to its right. A header bar sits above both, holding the product logo/name — with a small "Admin" badge to distinguish it from the Client Panel — on the left, and the user menu on the right.

## Responsive Behavior
- **Desktop:** Sidebar fixed open on the left; full-width content area.
- **Tablet:** Sidebar remains visible but narrower (condensed width).
- **Mobile:** Sidebar collapses behind a hamburger menu in the header; opens as an overlay/drawer that closes on navigation or backdrop click.

## Components
- `AppShell.tsx` — Top-level layout: header, logo/badge, responsive sidebar/drawer, and content slot. Accepts `navigationItems`, `user`, `onNavigate`, `onLogout`.
- `MainNav.tsx` — Renders the five nav items with icons, active-state styling (red left border, red text/icon, red-tinted background), and a click callback.
- `UserMenu.tsx` — Avatar/initials, name, and a dropdown with a logout action; closes on outside click.
