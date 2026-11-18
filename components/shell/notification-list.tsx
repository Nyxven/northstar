"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { clearNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notifications";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmptyState, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type Item = { id: string; title: string; body: string | null; href: string | null; read: boolean; ago: string; type: string };

export function NotificationList({ items }: { items: Item[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const unread = items.filter((i) => !i.read).length;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) toast.error(result.error ?? "Something went wrong.");
    });

  if (items.length === 0) {
    return (
      <Panel>
        <EmptyState mascot="idle" icon={<Bell />} title="No notifications" description="Reminders appear here as deadlines, exams and tasks approach." />
      </Panel>
    );
  }

  return (
    <>
      <div className="mb-3 flex justify-end gap-2">
        {unread > 0 ? (
          <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => markAllNotificationsRead({}))}>
            <CheckCheck className="size-4" />
            Mark all read
          </Button>
        ) : null}
        <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => clearNotifications({}))}>
          <Trash2 className="size-4" />
          Clear all
        </Button>
      </div>
      <Panel className="divide-y divide-line overflow-hidden">
        {items.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              if (!n.read) run(() => markNotificationRead({ id: n.id }));
              if (n.href) router.push(n.href);
            }}
            className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-hover/60"
          >
            <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-accent")} />
            <span className="min-w-0 flex-1">
              <span className={cn("block text-[13.5px]", n.read ? "text-muted" : "font-medium")}>{n.title}</span>
              {n.body ? <span className="mt-0.5 block text-xs text-muted">{n.body}</span> : null}
            </span>
            <span className="shrink-0 text-xs text-faint">{n.ago}</span>
          </button>
        ))}
      </Panel>
      <p className="mt-3 text-xs text-faint">
        Notifications older than 90 days are removed automatically. <Link href="/settings" className="text-accent-text hover:underline">Notification settings</Link>
      </p>
    </>
  );
}
