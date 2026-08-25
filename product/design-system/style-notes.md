# Visual Style Notes

Reference: editorial/art-poster mood board (black-and-white photography + single red accent).

## Color Logic
- Only two poles: black-and-white/grayscale photography and one bold red accent (`red` primary). No other hues.
- Red is used sparingly and pointedly — one word in a headline, a ribbon/tape graphic over a photo, a thin divider line. Never a large fill.
- Background is not pure white — a warm, slightly grainy off-white/light-grey (`stone` neutral), giving a paper-like, slightly vintage feel against the harsh black-and-white photography.
- Text and graphic elements default to near-black (`zinc` secondary); red is reserved for emphasis only.

## Typography
- Headings: large, dramatic serif/slab with strong stroke contrast (e.g. Playfair Display) — big, editorial, sometimes with a worn/print texture.
- Within a headline, exactly one key word is set in red; the rest stays black. This is the primary emphasis device — not bold, not underline, color.
- Supporting captions: small sans-serif body text (Inter), 1-2 lines, much smaller scale than the headline (5-8x size contrast).

## Imagery
- Black-and-white or duotone photography, high contrast, dramatic shadow.
- Occasional red graphic overlays (ribbons, tape, thin frame lines) crossing or wrapping the subject.
- Photos bleed to the edge of their container — no padding/border around images.

## Layout
- Asymmetric, poster-style composition — not centered like a typical app screen; headline and image sit off-axis like a magazine spread.
- Generous negative space around text despite dense photographic blocks.
- A red horizontal band or ribbon is sometimes used as a divider/underline rather than just as text color.

## Mood
- Editorial, dramatic, art-directed — closer to an art magazine cover than a typical SaaS interface.
- Strict hierarchy: one accent color (red) + one strong contrast (black/white), no gradients or extra hues.

## Color Proportions
- **~65-70% Neutral (`stone`)** — backgrounds, padding, cards, whitespace. The dominant tone that gives the UI room to breathe.
- **~25-30% Secondary (`zinc`, near-black)** — text, icons, borders, black-and-white photography/avatars, dark UI chrome (headers, footers, secondary buttons).
- **~3-5% Primary (`red`)** — accent points only: the active CTA, a like/dislike moment, a "LIVE" badge, a single divider line. Never a large fill.

Rule of thumb: if a screen has more than one prominent red element at a time, it's diluting the accent — pull back to a single focal point. Red should always sit against black/white, never next to another bright hue. In body text, keep ~90%+ near-black and reserve red for a single emphasized word or metric per view, mirroring the poster headlines.

## Design Token Mapping
- Primary: `red`
- Secondary: `zinc`
- Neutral: `stone`
- Heading font: `Playfair Display`
- Body font: `Inter`
- Mono font: `IBM Plex Mono`
