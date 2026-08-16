import { LayoutGrid, ShoppingCart, User } from "lucide-react";

import { MainNav } from "../navigation/MainNav";
import { MobileNav } from "../navigation/MobileNav";
import { SearchBar } from "../navigation/SearchBar";

export function SiteHeader(): JSX.Element {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface-raised/95 backdrop-blur supports-[backdrop-filter]:bg-surface-raised/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <MobileNav />

        <a href="/" className="flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600 rounded-md">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white dark:bg-accent-500">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden text-base font-bold text-foreground sm:inline">اسلایدبازار</span>
        </a>

        <MainNav />

        <div className="hidden flex-1 md:block">
          <SearchBar className="max-w-md" />
        </div>

        <div className="flex flex-1 items-center justify-end gap-1 md:flex-none">
          <a
            href="/account"
            aria-label="حساب کاربری"
            className="rounded-lg p-2 text-foreground-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600"
          >
            <User className="h-5 w-5" aria-hidden="true" />
          </a>
          <a
            href="/cart"
            aria-label="سبد خرید"
            className="relative rounded-lg p-2 text-foreground-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="border-t border-border px-4 py-2 md:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
