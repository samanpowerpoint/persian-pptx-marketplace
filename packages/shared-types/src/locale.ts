/**
 * §17 — kept as a plain union (mirrored from the Prisma `Locale` enum,
 * not imported from @marketplace/database) so the frontend package never
 * needs a Prisma-generated dependency just to know what locales exist.
 */
export const SUPPORTED_LOCALES = ["fa", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fa";
