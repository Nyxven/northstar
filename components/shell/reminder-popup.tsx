"use client";

import * as React from "react";
import Link from "next/link";
import { AlarmClock, X } from "lucide-react";
import { markNotificationRead } from "@/lib/actions/notifications";
import { Mascot } from "@/components/ui/mascot";
import type { ShellNotification } from "./app-shell";

const SEEN_KEY = "northstar.reminders.popped";
const REMINDER_TYPES = new Set(["tasks", "deadline", "exam", "documents"]);

function readSeen(): string[] {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeSeen(ids: string[]) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-200)));
  } catch {
    /* Shown again next time, that's all. */
  }
}

/**
 * Pops up new task, deadline and exam reminders from the last day when the app
 * opens, once per reminder on this device. Dismissing marks it read; the bell
 * keeps the full list.
 */
export function ReminderPopup({ items }: { items: ShellNotification[] }) {
  const [shown, setShown] = React.useState<ShellNotification[]>([]);

  React.useEffect(() => {
    const seen = new Set(readSeen());
    const dayAgo = Date.now() - 24 * 3600_000;
    const fresh = items.filter((n) => !n.read && REMINDER_TYPES.has(n.type) && Date.parse(n.createdAt) > dayAgo && !seen.has(n.id));
    if (fresh.length === 0) return;
    writeSeen([...seen, ...fresh.map((n) => n.id)]);
    setShown((current) => [...current, ...fresh.filter((n) => !current.some((c) => c.id === n.id))].slice(0, 4));
  }, [items]);

  if (shown.length === 0) return null;

  function dismiss(id: string, markRead: boolean) {
    setShown((current) => current.filter((n) => n.id !== id));
    if (markRead) void markNotificationRead({ id });
  }

  return (
    <section
      aria-label="Reminders"
      aria-live="polite"
      className="fixed right-3 top-16 z-40 w-[min(23rem,calc(100%-1.5rem))] animate-pop rounded-2xl border border-line bg-raised p-3 shadow-pop sm:right-6"
    >
      <div className="mb-2 flex items-center gap-2">
        <Mascot mood="happy" className="size-8" />
        <p className="flex-1 text-[13px] font-semibold">
          {shown.length === 1 ? "Reminder" : `${shown.length} reminders`}
        </p>
        <button
          type="button"
          onClick={() => setShown([])}
          className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-fg"
          aria-label="Close reminders"
        >
          <X className="size-4" />
        </button>
      </div>
      <ul className="space-y-1.5">
        {shown.map((n) => (
          <li key={n.id} className="flex items-start gap-2.5 rounded-xl bg-bg/60 px-3 py-2.5">
            <AlarmClock className="mt-0.5 size-4 shrink-0 text-accent-text" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium leading-snug">{n.title}</p>
              {n.body ? <p className="mt-0.5 text-[12px] leading-snug text-muted">{n.body}</p> : null}
              <div className="mt-1.5 flex gap-3 text-[12px] font-medium">
                {n.href ? (
                  <Link href={n.href} onClick={() => dismiss(n.id, true)} className="text-accent-text hover:underline">
                    Open
                  </Link>
                ) : null}
                <button type="button" onClick={() => dismiss(n.id, true)} className="text-muted hover:text-fg">
                  Got it
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
