# Tailwind Color Configuration

MusicCrawd uses Tailwind's built-in color palettes directly — no custom color definitions or `tailwind.config.js` overrides. Tailwind v4 utility classes reference these color families by name (e.g. `bg-red-600`, `text-zinc-900`, `border-stone-200`).

## Color Choices

- **Primary:** `red` — Used sparingly and pointedly: the active nav item, primary CTAs ("New Client", vote buttons), "Now Playing" tags, error/alert accents. Reference: `product/design-system/style-notes.md` — red should never be a large fill, and a screen should rarely have more than one prominent red element at a time.
- **Secondary:** `zinc` — Used for body text, icons, and UI chrome (near-black). This is the dominant text color throughout.
- **Neutral:** `stone` — Used for backgrounds, card surfaces, borders, and secondary/muted text. The warm, slightly off-white background tone that gives screens room to breathe.

## Color Proportions (target mix)

- **~65-70% Neutral (`stone`)** — backgrounds, padding, cards, whitespace
- **~25-30% Secondary (`zinc`)** — text, icons, borders, chrome
- **~3-5% Primary (`red`)** — accent points only

## Usage Examples

```
Primary button:      bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-500
Active nav indicator: text-red-700 dark:text-red-400 (or a red-600 left border/underline)
Error/alert badge:    bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400
Body text:            text-zinc-900 dark:text-zinc-100 (headings), text-zinc-700 dark:text-zinc-300 (body)
Muted/secondary text: text-stone-500 dark:text-stone-400
Card surface:         bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800
Page background:      bg-stone-50 dark:bg-stone-950
```

## Dark Mode

Every screen supports light and dark mode via Tailwind's `dark:` variant. Background surfaces shift from `white`/`stone-50` to `stone-950`/`stone-900`, text shifts from `zinc-900` to `zinc-100`, and the red accent shifts one step lighter (`red-600` → `red-400`/`red-500`) for sufficient contrast on dark backgrounds.
