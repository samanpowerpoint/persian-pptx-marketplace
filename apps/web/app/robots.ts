import type { MetadataRoute } from "next";

const siteUrl = process.env["NEXT_PUBLIC_SITE_URL"] ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Paths that don't exist yet (admin/account/cart) are pre-disallowed
        // here so no developer has to remember to add this rule once those
        // routes land in Phase 1/2 — SRS §7.
        disallow: ["/admin", "/account", "/cart"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
