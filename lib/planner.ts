import "server-only";
import { and, desc, eq, gte, isNull, or, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { addDays, todayIn } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, events, subjects, tasks } from "@/lib/db/schema";
import type { CalendarItem } from "@/components/calendar/month-grid";
import type { TaskRow } from "@/components/tasks/board";

/** Open tasks plus the last 60 days of completed ones. */
export async function getTasks(user: CurrentUser): Promise<TaskRow[]> {
  const rows = await db()
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, user.id),
        or(isNull(tasks.completedAt), gte(tasks.completedAt, new Date(Date.now() - 60 * 86_400_000))),
      ),
    )
    .orderBy(sql`${tasks.dueDate} asc nulls last`, desc(tasks.createdAt));
  return rows.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    dueDate: t.dueDate,
    priority: t.priority,
    category: t.category,
    recurrence: t.recurrence,
    remindDays: t.remindDays,
    applicationId: t.applicationId,
    done: Boolean(t.completedAt),
    completedOn: t.completedAt ? todayIn(user.timezone, t.completedAt) : null,
  }));
}

export type EventRow = {
  id: string;
  title: string;
  kind: string;
  day: string;
  startTime: string | null;
  endTime: string | null;
  notes: string | null;
  subjectId: string | null;
};

/** Everything dated, merged into one feed: application dates, tasks and the user's own events. */
export async function getCalendar(user: CurrentUser) {
  const from = addDays(user.today, -180);
  const [apps, taskRows, eventRows, subjectRows] = await Promise.all([
    db()
      .select()
      .from(applications)
      .where(and(eq(applications.userId, user.id), isNull(applications.archivedAt))),
    db()
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), gte(tasks.dueDate, from))),
    db()
      .select()
      .from(events)
      .where(and(eq(events.userId, user.id), gte(events.day, from))),
    db().select({ id: subjects.id, name: subjects.name }).from(subjects).where(eq(subjects.userId, user.id)).orderBy(subjects.name),
  ]);

  const items: CalendarItem[] = [];
  for (const a of apps) {
    const name = a.category === "cet" && a.program ? a.program : a.institution;
    const href = `/applications/${a.id}`;
    if (a.deadline) items.push({ id: `a-${a.id}-d`, date: a.deadline, title: `${name} deadline`, kind: "deadline", href, subtitle: a.status });
    if (a.examDate) items.push({ id: `a-${a.id}-e`, date: a.examDate, title: `${name} exam`, kind: "exam", href, subtitle: a.status });
    if (a.opensOn) items.push({ id: `a-${a.id}-o`, date: a.opensOn, title: `${name} opens`, kind: "opens", href, subtitle: a.status });
  }
  for (const t of taskRows) {
    if (!t.dueDate) continue;
    items.push({ id: `t-${t.id}`, date: t.dueDate, title: t.title, kind: "task", href: "/tasks", done: Boolean(t.completedAt), subtitle: t.category });
  }
  const subjectName = new Map(subjectRows.map((s) => [s.id, s.name]));
  for (const e of eventRows) {
    items.push({
      id: `e-${e.id}`,
      eventId: e.id,
      date: e.day,
      title: e.title,
      kind: e.kind === "review" ? "review" : e.kind === "personal" ? "personal" : "reminder",
      time: e.startTime,
      subtitle: e.subjectId ? subjectName.get(e.subjectId) : undefined,
    });
  }
  items.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "99").localeCompare(b.time ?? "99") || a.title.localeCompare(b.title));

  const eventList: EventRow[] = eventRows.map((e) => ({
    id: e.id,
    title: e.title,
    kind: e.kind,
    day: e.day,
    startTime: e.startTime,
    endTime: e.endTime,
    notes: e.notes,
    subjectId: e.subjectId,
  }));
  return { items, events: eventList, subjects: subjectRows };
}
