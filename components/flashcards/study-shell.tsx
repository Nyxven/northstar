"use client";

import * as React from "react";
import Link from "next/link";
import { Settings2, X } from "lucide-react";
import { finishFlashcardSession } from "@/lib/actions/flashcards";
import { Button } from "@/components/ui/button";

/** Top bar shared by Learn, Test and Match: mode name, deck, options and a close button back to the set. */
export function StudyTopBar({
  mode,
  icon,
  deck,
  onOptions,
  children,
}: {
  mode: string;
  icon: React.ReactNode;
  deck: { id: string; name: string };
  onOptions?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text [&_svg]:size-[18px]">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-tight tracking-tight">{mode}</p>
        <p className="truncate text-xs text-muted">{deck.name}</p>
      </div>
      {children}
      {onOptions ? (
        <Button variant="secondary" size="sm" onClick={onOptions}>
          <Settings2 className="size-4" />
          <span className="hidden sm:inline">Options</span>
        </Button>
      ) : null}
      <Link
        href={`/flashcards/${deck.id}`}
        aria-label="Close and go back to the set"
        className="grid size-9 place-items-center rounded-[10px] text-muted transition-colors hover:bg-hover hover:text-fg"
      >
        <X className="size-5" />
      </Link>
    </div>
  );
}

/**
 * Counts study time while a mode is open and records it once, when the
 * student finishes or leaves. The server ignores very short sessions.
 */
export function useStudyClock(deckId: string) {
  const started = React.useRef(Date.now());
  const answered = React.useRef(0);
  const logged = React.useRef(false);

  const log = React.useCallback(() => {
    if (logged.current || answered.current < 1) return;
    logged.current = true;
    const seconds = Math.round((Date.now() - started.current) / 1000);
    void finishFlashcardSession({ deckId, seconds: Math.min(seconds, 4 * 3600), reviewed: Math.min(answered.current, 1000) });
  }, [deckId]);

  React.useEffect(() => {
    const onHide = () => log();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      log();
    };
  }, [log]);

  return React.useMemo(
    () => ({
      answered: () => {
        answered.current++;
      },
      finish: log,
      restart: () => {
        started.current = Date.now();
        answered.current = 0;
        logged.current = false;
      },
    }),
    [log],
  );
}

export function readStore<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeStore(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Progress just won't be remembered on this device. */
  }
}
