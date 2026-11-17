import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { REQUIREMENT_DONE, SETTLED_STATUSES } from "@/lib/constants";
import { daysBetween } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, events, notifications, requirements, tasks } from "@/lib/db/schema";

type NewNotification = typeof notifications.$inferInsert;

/** Reminders fire when a date first comes within 14 days, 7 days and 48 hours. */
const THRESHOLDS = [2, 7, 14];

function thresholdFor(daysLeft: number): number | null {
  if (daysLeft < 0) return null;
  return THRESHOLDS.find((t) => daysLeft <= t) ?? null;
}

function inDays(n: number) {
  return n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
}

/**
 * Creates any reminders the user is due, respecting their preferences.
 * Idempotent: each reminder has a dedupe key, so running this on every
 * dashboard visit and again from the daily job never produces duplicates.
 * Returns how many new notifications were created.
 */
export async function syncReminders(user: CurrentUser): Promise<number> {
  const prefs = user.notificationPrefs;
  const { today } = user;

  const [apps, reqs, dueTasks, reviewEvents] = await Promise.all([
    db()
      .select()
      .from(applications)
      .where(and(eq(applications.userId, user.id), isNull(applications.archivedAt))),
    db()
      .select({ applicationId: requirements.applicationId, status: requirements.status })
      .from(requirements)
      .where(eq(requirements.userId, user.id)),
    prefs.tasks
      ? db()
          .select({ id: tasks.id, title: tasks.title })
          .from(tasks)
          .where(and(eq(tasks.userId, user.id), eq(tasks.dueDate, today), isNull(tasks.completedAt)))
      : Promise.resolve([]),
    prefs.reviews
      ? db()
          .select({ id: events.id, title: events.title, startTime: events.startTime })
          .from(events)
          .where(and(eq(events.userId, user.id), eq(events.day, today), eq(events.kind, "review")))
      : Promise.resolve([]),
  ]);

  const missingByApp = new Map<string, number>();
  for (const r of reqs) {
    if (!r.applicationId || REQUIREMENT_DONE.has(r.status)) continue;
    missingByApp.set(r.applicationId, (missingByApp.get(r.applicationId) ?? 0) + 1);
  }

  const rows: NewNotification[] = [];
  for (const app of apps) {
    const name = app.category === "cet" && app.program ? app.program : app.institution;
    const href = `/applications/${app.id}`;
    const settled = SETTLED_STATUSES.has(app.status);

    if (app.deadline && !settled) {
      const left = daysBetween(today, app.deadline);
      const threshold = thresholdFor(left);
      if (threshold !== null && prefs.deadlines) {
        rows.push({
          userId: user.id,
          type: "deadline",
          title: `${name} deadline is ${inDays(left)}`,
          body: app.category === "scholarship" ? "Scholarship application deadline." : "Application deadline.",
          href,
          dedupeKey: `deadline:${app.id}:${app.deadline}:${threshold}`,
        });
      }
      const missing = missingByApp.get(app.id) ?? 0;
      if (left >= 0 && left <= 14 && missing > 0 && prefs.documents) {
        rows.push({
          userId: user.id,
          type: "documents",
          title: `${missing} ${missing === 1 ? "requirement" : "requirements"} still open for ${name}`,
          body: `The deadline is ${inDays(left)}.`,
          href,
          dedupeKey: `documents:${app.id}:${app.deadline}:${thresholdFor(left) ?? 14}`,
        });
      }
    }

    if (app.examDate && prefs.exams) {
      const left = daysBetween(today, app.examDate);
      const threshold = thresholdFor(left);
      if (threshold !== null) {
        rows.push({
          userId: user.id,
          type: "exam",
          title: `${name} exam is ${inDays(left)}`,
          body: "Check your test permit, venue and what to bring.",
          href,
          dedupeKey: `exam:${app.id}:${app.examDate}:${threshold}`,
        });
      }
    }
  }

  if (dueTasks.length > 0) {
    const first = dueTasks[0];
    rows.push({
      userId: user.id,
      type: "tasks",
      title: dueTasks.length === 1 && first ? `Due today: ${first.title}` : `${dueTasks.length} tasks are due today`,
      body: dueTasks.length > 1 ? dueTasks.slice(0, 3).map((t) => t.title).join(" · ") : null,
      href: "/tasks",
      dedupeKey: `tasks:${today}`,
    });
  }

  for (const event of reviewEvents) {
    rows.push({
      userId: user.id,
      type: "review",
      title: `Review session today: ${event.title}`,
      body: event.startTime ? `Scheduled for ${event.startTime}.` : null,
      href: "/calendar",
      dedupeKey: `review:${event.id}:${today}`,
    });
  }

  if (rows.length === 0) return 0;
  const inserted = await db()
    .insert(notifications)
    .values(rows)
    .onConflictDoNothing({ target: [notifications.userId, notifications.dedupeKey] })
    .returning({ id: notifications.id });
  return inserted.length;
}

/** Keeps the notifications table from growing without bound. */
export async function pruneOldNotifications() {
  await db().execute(sql`delete from ${notifications} where ${notifications.createdAt} < now() - interval '90 days'`);
}
