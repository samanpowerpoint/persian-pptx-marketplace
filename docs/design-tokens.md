# Design Token Spec — v1.0

Source of truth: `packages/config/design-tokens.json`. This document explains
*why* each value was chosen — the JSON is what code consumes, this is what a
human reviews before Phase 1 builds a single screen on top of it, per SRS §8.

## Color

One accent color (`accent.600` light / `accent.400` dark — a restrained
indigo-violet), an 11-step neutral gray ramp, and four semantic colors
(success/warning/danger/info) — nothing else. This is deliberate: Stripe,
Linear, and Vercel all read as "designed" largely *because* they resist
adding more colors, not because their palette is complex. Every UI decision
should be expressible in grayscale + the one accent; reaching for a new color
is a signal to reconsider the design, not add a token.

Light and dark are defined as **semantic** tokens (`background`, `surface`,
`foreground`, `border`, `accent`...) that reference the raw color ramp, never
the reverse — components should always consume `color.light.background` /
`color.dark.background` (switched via the theme provider), never
`color.gray.950` directly. This is what makes the dark-mode toggle a
color-token swap instead of a per-component rewrite.

## Spacing

A 4px base unit (`0.25rem`), extended non-linearly at the larger end (jumps
of 4 beyond `16`) because large gaps are used far less often and a purely
linear scale would produce more usable values than any design needs —
exactly the kind of unnecessary decision surface that leads to inconsistent
ad-hoc spacing in practice.

## Typography

**Vazirmatn** — the modern standard Persian webfont with genuinely good
Latin-glyph support too (for prices, English SKUs, mixed-content strings),
correct RTL metrics, and a variable-weight file (better performance than
loading 4 separate font-weight files, directly serving the Core Web Vitals
commitment in SRS §7/§9).

Type scale follows a ~1.2 modular ratio — close enough to the eye that nearby
sizes feel like a deliberate system, wide enough at the extremes (`xs` to
`6xl`) to cover everything from a form hint to a homepage hero without
inventing one-off sizes later.

## Radius

`md` (`0.5rem`) is the default for buttons/inputs/cards — soft enough to feel
contemporary, restrained enough to not read as "bubbly." `full` exists only
for pills/avatars/badges, never for a rectangular content container.

## Shadow / Elevation

Four levels only (`sm`→`xl`), each a **combination** of a tight, low-opacity
shadow and a longer soft one — this two-layer approach is what makes
Stripe/Linear-style shadows look "crisp" rather than "muddy," compared to a
single large blurred shadow. Elevation should map directly to z-index
intent: `sm` = subtle separation (input focus), `md` = card/dropdown, `lg`
= popover/modal, `xl` = the rare full-screen overlay.

## Motion

Three durations (`fast`/`base`/`slow`), three easing curves (`enter` decelerates,
`exit` accelerates, `standard` for state changes that are neither) — covers
every interaction case in SRS §8 without inventing bespoke timing per
component, which is how motion consistency erodes over a project's lifetime.

## Enforcement

Once Phase 1 builds the Tailwind config, it will consume this JSON file
directly (`theme.extend` generated from these tokens) rather than
redeclaring the values — the JSON stays the single source of truth, not a
reference a developer copies from once and then drifts away from.
