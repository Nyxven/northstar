import "server-only";
import { and, between, eq, isNotNull, isNull, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { REQUIREMENT_DONE, SETTLED_STATUSES } from "@/lib/constants";
import { addDays, daysBetween, formatDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, events, notifications, requirements, tasks } from "@/lib/db/schema";
import { matchSource, nextExam, relevantDeadline, relevantMilestones, trackedSources, type Period } from "@/lib/periods";
import { getPeriods } from "@/lib/tracker";

type NewNotification = typeof notifications.$inferInsert;

/** Reminders fire when a date first comes within 14 days, 7 days and 48 hours. */
const THRESHOLDS = [2, 7, 14];

function thresholdFor(daysLeft: number): number | null {
  if (daysLeft < 0) return null;
  return THRESHOLDS.find((t) => daysLeft <= t) ?? null;
}

function lower(label: string) {
  return /^[A-Z]{2,}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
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
          .select({ id: tasks.id, title: tasks.title, dueDate: tasks.dueDate, remindDays: tasks.remindDays })
          .from(tasks)
          .where(
            and(eq(tasks.userId, user.id), isNull(tasks.completedAt), isNotNull(tasks.dueDate), between(tasks.dueDate, addDays(today, -7), addDays(today, 14))),
          )
      : Promise.resolve([]),
    prefs.reviews
      ? db()
          .select({ id: events.id, title: events.title, startTime: events.startTime })
          .from(events)
          .where(and(eq(events.userId, user.id), eq(events.day, today), eq(events.kind, "review")))
      : Promise.resolve([]),
  ]);
  const periods: Map<string, Period> = prefs.deadlines || prefs.exams ? await getPeriods() : new Map();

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
    const key = matchSource(app);
    const period = key ? periods.get(key) : undefined;
    const tracked = relevantDeadline(period, app.category);

    /* Dates the tracker found, used only where the student has not entered their own. */
    if (!settled && period && prefs.deadlines) {
      if (!app.deadline && tracked) {
        const left = daysBetween(today, tracked.date);
        const threshold = thresholdFor(left);
        if (threshold !== null) {
          const what = /^last day/i.test(tracked.label) ? "last day to apply" : lower(tracked.label);
          rows.push({
            userId: user.id,
            type: "deadline",
            title: `${name}: ${what} is ${inDays(left)}`,
            body: `${formatDate(tracked.date, "weekday")}. Found by the deadline tracker; confirm on the school's site.`,
            href,
            dedupeKey: `tracked-deadline:${app.id}:${tracked.date}:${threshold}`,
          });
        }
      }
      /* Other cut-offs in the cycle, such as a payment deadline for an earlier test date. */
      const sourceKind = trackedSources().find((s) => s.key === key)?.kind ?? "school";
      for (const m of relevantMilestones(period, app.category, sourceKind)) {
        if (m.kind !== "deadline" || m.date === tracked?.date || m.date === app.deadline) continue;
        const left = daysBetween(today, m.date);
        const threshold = thresholdFor(left);
        if (threshold === null || threshold > 7) continue;
        rows.push({
          userId: user.id,
          type: "deadline",
          title: `${name}: ${lower(m.label)} is ${inDays(left)}`,
          body: `${formatDate(m.date, "weekday")}. Found by the deadline tracker.`,
          href,
          dedupeKey: `tracked-cutoff:${app.id}:${m.date}:${threshold}`,
        });
      }
    }
    if (!app.examDate && period && prefs.exams) {
      const exam = nextExam(period, today);
      if (exam) {
        const left = daysBetween(today, exam.date);
        const threshold = thresholdFor(left);
        if (threshold !== null) {
          rows.push({
            userId: user.id,
            type: "exam",
            title: `${name}: ${exam.label} is ${inDays(left)}`,
            body: "Check your test permit, venue and what to bring.",
            href,
            dedupeKey: `tracked-exam:${app.id}:${exam.date}:${threshold}`,
          });
        }
      }
    }

    const deadline = app.deadline ?? (tracked?.date ?? null);
    if (deadline && !settled) {
      const left = daysBetween(today, deadline);
      const threshold = thresholdFor(left);
      if (threshold !== null && prefs.deadlines && app.deadline) {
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
          dedupeKey: `documents:${app.id}:${deadline}:${thresholdFor(left) ?? 14}`,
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

  /*
   * Task reminders: a heads-up the chosen number of days before (by default on
   * the day only), another on the due date, and one nudge if it slips past.
   */
  for (const task of dueTasks) {
    if (!task.dueDate) continue;
    const remind = task.remindDays ?? 0;
    if (remind < 0) continue;
    const left = daysBetween(today, task.dueDate);
    if (left < 0) {
      rows.push({
        userId: user.id,
        type: "tasks",
        title: `Overdue: ${task.title}`,
        body: `It was due ${formatDate(task.dueDate, "weekday")}.`,
        href: "/tasks",
        dedupeKey: `task-overdue:${task.id}:${task.dueDate}`,
      });
    } else if (left === 0) {
      rows.push({ userId: user.id, type: "tasks", title: `Due today: ${task.title}`, body: null, href: "/tasks", dedupeKey: `task-due:${task.id}:${task.dueDate}` });
    } else if (left <= remind) {
      rows.push({
        userId: user.id,
        type: "tasks",
        title: `Due ${inDays(left)}: ${task.title}`,
        body: formatDate(task.dueDate, "weekday"),
        href: "/tasks",
        dedupeKey: `task-soon:${task.id}:${task.dueDate}`,
      });
    }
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

const lastSync = new Map<string, number>();

/**
 * Runs syncReminders at most every 20 minutes per student on this server, so
 * reminders appear as soon as the app is opened without a query on every page.
 */
export async function syncRemindersThrottled(user: CurrentUser) {
  const now = Date.now();
  if ((lastSync.get(user.id) ?? 0) > now - 20 * 60_000) return 0;
  lastSync.set(user.id, now);
  return syncReminders(user).catch((error: unknown) => {
    console.error("Reminder sync failed:", error);
    return 0;
  });
}

/** Keeps the notifications table from growing without bound. */
export async function pruneOldNotifications() {
  await db().execute(sql`delete from ${notifications} where ${notifications.createdAt} < now() - interval '90 days'`);
}
