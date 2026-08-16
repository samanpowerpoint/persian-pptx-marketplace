"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * `attribute="class"` toggles the `.dark` class on `<html>`, which is what
 * app/globals.css and tailwind.config.ts key off of. `defaultTheme="system"`
 * respects the OS-level light/dark preference per SRS §8; the toggle itself
 * (a visible switch a user can override) is a Phase 1 UI component — this
 * provider is the infrastructure it will sit on top of.
 */
export function ThemeProvider({ children }: ThemeProviderProps): JSX.Element {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
