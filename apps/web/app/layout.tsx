import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import type { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";

import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const siteUrl = process.env["NEXT_PUBLIC_SITE_URL"] ?? "http://localhost:3000";

/**
 * SRS §7 — every page needs full metadata, enforced as a shared
 * layout-level default rather than left to be remembered per-page. Phase 1
 * routes override `title`/`description`/`openGraph` via their own
 * `generateMetadata()`, inheriting everything else (metadataBase, robots
 * defaults, icons) from here.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "فروشگاه فایل‌های پاورپوینت",
    template: "%s | فروشگاه فایل‌های پاورپوینت",
  },
  description: "فروشگاه تخصصی فایل‌های پاورپوینت آماده برای دانلود فوری.",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "فروشگاه فایل‌های پاورپوینت",
  },
};

export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
