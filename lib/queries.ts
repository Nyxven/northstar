import "server-only";
import { cache } from "react";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { timeAgo } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, notifications } from "@/lib/db/schema";

/** Short label list of the user's active applications, for pickers. */
export const getApplicationOptions = cache(async (userId: string) => {
  const rows = await db()
    .select({
      id: applications.id,
      institution: applications.institution,
      program: applications.program,
      category: applications.category,
    })
    .from(applications)
    .where(and(eq(applications.userId, userId), isNull(applications.archivedAt)))
    .orderBy(applications.institution);
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    label: r.program && r.category === "cet" ? `${r.program} · ${r.institution}` : r.institution,
  }));
});

export const getShellNotifications = cache(async (userId: string) => {
  const [items, counts] = await Promise.all([
    db()
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(8),
    db()
      .select({ unread: sql<number>`count(*)::int` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt))),
  ]);
  return {
    unread: counts[0]?.unread ?? 0,
    items: items.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      href: n.href,
      read: Boolean(n.readAt),
      ago: timeAgo(n.createdAt),
      type: n.type,
      createdAt: n.createdAt.toISOString(),
    })),
  };
});
