"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type ThemeChoice = "system" | "light" | "dark";
const STORAGE_KEY = "northstar-theme";

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the
 * wrong theme. First visit follows the system; after that the saved choice wins.
 */
export const themeScript = `(function(){try{var c=localStorage.getItem("${STORAGE_KEY}")||"system";var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var t=d?"dark":"light";document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"#070c18":"#f5f7fb")}catch(e){document.documentElement.dataset.theme="dark"}})();`;

function resolve(choice: ThemeChoice): "light" | "dark" {
  if (choice === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return choice;
}

function apply(choice: ThemeChoice) {
  const theme = resolve(choice);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#070c18" : "#f5f7fb");
}

const listeners = new Set<() => void>();

function readChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (readChoice() === "system") apply("system");
  };
  media.addEventListener("change", onSystem);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onSystem);
  };
}

export function useTheme() {
  const choice = React.useSyncExternalStore<ThemeChoice>(subscribe, readChoice, () => "system");
  const setChoice = React.useCallback((next: ThemeChoice) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Private mode: the theme still applies for this visit. */
    }
    apply(next);
    listeners.forEach((l) => l());
  }, []);
  return { choice, setChoice };
}

/** Compact button: toggles between light and dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const { setChoice } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setChoice(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}
      className={cn(
        "grid size-9 place-items-center rounded-[10px] text-muted transition-colors duration-200 hover:bg-hover hover:text-fg",
        className,
      )}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
    >
      <Sun className="hidden size-[18px] [[data-theme=dark]_&]:block" aria-hidden="true" />
      <Moon className="size-[18px] [[data-theme=dark]_&]:hidden" aria-hidden="true" />
    </button>
  );
}

/** Three-way picker for Settings. */
export function ThemePicker() {
  const { choice, setChoice } = useTheme();
  const options: { value: ThemeChoice; label: string; icon: React.ReactNode }[] = [
    { value: "system", label: "System", icon: <Monitor className="size-4" /> },
    { value: "light", label: "Light", icon: <Sun className="size-4" /> },
    { value: "dark", label: "Dark", icon: <Moon className="size-4" /> },
  ];
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={choice === option.value}
          onClick={() => setChoice(option.value)}
          className={cn(
            "flex h-10 items-center justify-center gap-2 rounded-[10px] border text-[13px] font-medium transition-colors duration-200",
            choice === option.value
              ? "border-accent bg-accent-soft text-accent-text"
              : "border-line text-muted hover:border-line-strong hover:text-fg",
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}
