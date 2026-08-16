import type { Config } from "tailwindcss";

import tokens from "../../packages/config/design-tokens.json";

/**
 * Every value here is read from packages/config/design-tokens.json, not
 * redeclared — see docs/design-tokens.md for the rationale behind each
 * token. If a value needs to change, it changes there, once, and this
 * config picks it up automatically.
 *
 * Two conversions happen below, deliberately kept separate from the
 * token file itself so the token JSON stays the single source of truth
 * for the *values* — only their *representation* is adapted here for
 * what Tailwind's config type specifically requires:
 *
 * - `fontSize`: Tailwind's tuple form is `[fontSize, { lineHeight }]`
 *   (https://v3.tailwindcss.com/docs/font-size#providing-a-default-line-height).
 *   `Object.fromEntries(...map(...))` without an explicit tuple return
 *   type infers a plain `(string | object)[]` array, not a 2-element
 *   tuple, so Tailwind's `KeyValuePair<string, [string, object]>` type
 *   rejects it. The map callback below is given an explicit tuple return
 *   type so the inferred array element type is a real tuple.
 * - `fontWeight`: the token file stores CSS's native numeric form
 *   (400, 500, ...), which is the semantically correct representation to
 *   reuse elsewhere (e.g. a future React Native consumer). Tailwind's
 *   `fontWeight` theme key specifically requires string values (it emits
 *   them directly into a `font-weight: <value>` CSS declaration as
 *   text), so they're stringified only at this point of consumption.
 */
const fontSize: Record<string, [string, { lineHeight: string }]> = Object.fromEntries(
  Object.entries(tokens.typography.fontSize).map(
    ([key, value]): [string, [string, { lineHeight: string }]] => [
      key,
      [value.size, { lineHeight: value.lineHeight }],
    ],
  ),
);

const fontWeight: Record<string, string> = Object.fromEntries(
  Object.entries(tokens.typography.fontWeight).map(
    ([key, value]): [string, string] => [key, String(value)],
  ),
);

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: tokens.color.accent,
        gray: tokens.color.gray,
        success: tokens.color.semantic.success,
        warning: tokens.color.semantic.warning,
        danger: tokens.color.semantic.danger,
        info: tokens.color.semantic.info,
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        "surface-raised": "var(--color-surface-raised)",
        foreground: "var(--color-foreground)",
        "foreground-muted": "var(--color-foreground-muted)",
        border: "var(--color-border)",
        "border-strong": "var(--color-border-strong)",
      },
      spacing: tokens.spacing,
      borderRadius: tokens.radius,
      fontFamily: {
        sans: tokens.typography.fontFamily.sans.split(",").map((f) => f.trim()),
      },
      fontSize,
      fontWeight,
      boxShadow: tokens.shadow,
      transitionDuration: tokens.motion.duration,
      transitionTimingFunction: tokens.motion.easing,
      screens: tokens.breakpoint,
    },
  },
  plugins: [],
};

export default config;
