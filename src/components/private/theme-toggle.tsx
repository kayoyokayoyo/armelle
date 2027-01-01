"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "kma-theme";

export function ThemeToggle() {
  const [dark, setDark] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      return;
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      aria-pressed={dark}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-foreground dark:border-[#243947] dark:bg-[#16262F] dark:text-[#C4D3E0] dark:hover:border-[#3A5568] dark:hover:bg-[#1E313D] dark:hover:text-white cursor-pointer"
    >
      {mounted && dark ? (
        <Sun className="h-[15px] w-[15px]" strokeWidth={1.9} aria-hidden="true" />
      ) : (
        <Moon className="h-[15px] w-[15px]" strokeWidth={1.9} aria-hidden="true" />
      )}
    </button>
  );
}
