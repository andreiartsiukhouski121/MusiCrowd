# Typography Configuration

MusicCrawd's visual style is editorial/art-poster inspired: a dramatic serif headline font paired with a clean sans body, plus a monospace face for numeric/technical data. See `product/design-system/style-notes.md` for the full visual rationale.

## Google Fonts Import

Add to your HTML `<head>` or CSS:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## Font Usage

- **Headings:** Playfair Display — large, dramatic serif with strong stroke contrast. Used for page titles (`h1`) and prominent numeric callouts (e.g. a track's score in Playlist Engine).
- **Body text:** Inter — all UI copy, labels, descriptions, form fields, nav items.
- **Code/technical:** IBM Plex Mono — numeric/technical values where a tabular, monospaced look reinforces precision (queue counts, track counts, score breakdown values, timestamps in some contexts).

## Implementation Note

The exported components apply fonts via inline `style={{ fontFamily: '...' }}` rather than Tailwind font utility classes, since this project has no `tailwind.config.js` (Tailwind v4). If your target codebase uses Tailwind, you can instead map these into `font-sans`/`font-serif`/`font-mono` utilities via CSS `@theme` variables, or keep the inline style approach — both work with the copied components as-is.
