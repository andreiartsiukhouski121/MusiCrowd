# Milestone 1: Platform Admin Shell

> **Provide alongside:** `product-overview.md`
> **Prerequisites:** None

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

Set up the design tokens and the **Platform Admin** application shell — the persistent chrome that wraps the super-admin, platform-operator-facing sections (Platform Admin section, and Playlist Engine).

## What to Implement

### 1. Design Tokens

Configure your styling system with these tokens:

- See `product-plan/design-system/tokens.css` for CSS custom properties
- See `product-plan/design-system/tailwind-colors.md` for Tailwind configuration
- See `product-plan/design-system/fonts.md` for Google Fonts setup

### 2. Platform Admin Application Shell

Copy the shell components from `product-plan/shell/platform-admin/components/` to your project:

- `AppShell.tsx` — Main layout wrapper
- `MainNav.tsx` — Navigation component
- `UserMenu.tsx` — User menu with avatar

**Wire Up Navigation:**

Connect navigation to your routing:
- **Clients** (`/clients`) — List of client accounts (e.g. gym chains), each of which can own multiple venue instances. This is the default/home view on load.
- **Instances** (`/instances`) — All venue instances across every client, with status and quick access to each one's Client Panel
- **Analytics** (`/analytics`) — Cross-venue voting and engagement analytics, aggregated across all instances
- **Billing** (`/billing`) — Subscription plans, invoices, and payment status per client
- **Settings** (`/settings`) — Platform-level configuration and admin account

**User Menu:**

The user menu expects:
- User name
- Avatar URL (optional)
- Logout callback

**Which sections use this shell:** Platform Admin, Playlist Engine

## Files to Reference

- `product-plan/design-system/` — Design tokens
- `product-plan/shell/platform-admin/README.md` — Shell design intent
- `product-plan/shell/platform-admin/components/` — Shell React components

## Done When

- [ ] Design tokens are configured
- [ ] Shell renders with navigation
- [ ] Navigation links to correct routes
- [ ] User menu shows user info
- [ ] Responsive on mobile
