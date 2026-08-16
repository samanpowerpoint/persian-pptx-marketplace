"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

export interface SearchBarProps {
  size?: "md" | "lg";
  placeholder?: string;
  className?: string;
}

export function SearchBar({ size = "md", placeholder = "جستجوی عنوان، موضوع یا دسته‌بندی…", className = "" }: SearchBarProps): JSX.Element {
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length === 0) return;
    window.location.href = `/search?q=${encodeURIComponent(trimmed)}`;
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={["relative", className].join(" ")}>
      <label htmlFor="marketplace-search" className="sr-only">
        جستجو در فروشگاه
      </label>
      <Search
        className={[
          "pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-foreground-muted",
          size === "lg" ? "h-5 w-5" : "h-4 w-4",
        ].join(" ")}
        aria-hidden="true"
      />
      <input
        id="marketplace-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className={[
          "w-full rounded-full border border-border bg-surface-raised text-foreground placeholder:text-foreground-muted",
          "transition-colors outline-none focus-visible:border-accent-600 focus-visible:ring-2 focus-visible:ring-accent-600/20",
          size === "lg" ? "h-14 ps-12 pe-4 text-base" : "h-10 ps-10 pe-4 text-sm",
        ].join(" ")}
      />
    </form>
  );
}
