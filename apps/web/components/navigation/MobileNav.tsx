"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

import { Drawer } from "../ui/Drawer";

const links = [
  { href: "/search", label: "فروشگاه" },
  { href: "/search?category=academic", label: "دانشگاهی" },
  { href: "/search?category=business", label: "کسب‌وکار" },
  { href: "/blog", label: "وبلاگ" },
  { href: "/account", label: "حساب کاربری" },
];

export function MobileNav(): JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="باز کردن منو"
        className="rounded-lg p-2 text-foreground transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600 lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="منو">
        <nav aria-label="ناوبری موبایل" className="flex flex-col gap-1">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </Drawer>
    </>
  );
}
