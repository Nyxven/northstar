import "server-only";
import { and, desc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { getApplications } from "@/lib/admissions";
import type { CurrentUser } from "@/lib/auth/guard";
import { SETTLED_STATUSES } from "@/lib/constants";
import { addDays, daysBetween, startOfWeek, weekday } from "@/lib/dates";
import { db } from "@/lib/db";
import { announcementStates, announcements, events, studySessions, subjects, tasks } from "@/lib/db/schema";
import { getStudyOverview } from "@/lib/study";

export type Priority = {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: "red" | "amber" | "blue" | "neutral";
  /** Present when the priority is a task that can be ticked off in place. */
  taskId?: string;
};

export type Deadline = { id: string; title: string; label: string; date: string; href: string };

export async function getDashboard(user: CurrentUser) {
  const { today } = user;
  const weekStart = startOfWeek(today);

  const [apps, openTasks, todayEvents, study, weekSubjects, latestUpdates] = await Promise.all([
    getApplications(user),
    db()
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), isNull(tasks.completedAt), lte(tasks.dueDate, addDays(today, 30))))
      .orderBy(tasks.dueDate),
    db()
      .select()
      .from(events)
      .where(and(eq(events.userId, user.id), eq(events.day, today))),
    getStudyOverview(user),
    db()
      .select({ name: subjects.name, color: subjects.color, minutes: sql<number>`sum(${studySessions.minutes})::int` })
      .from(studySessions)
      .innerJoin(subjects, eq(subjects.id, studySessions.subjectId))
      .where(and(eq(studySessions.userId, user.id), gte(studySessions.localDate, weekStart)))
      .groupBy(subjects.name, subjects.color)
      .orderBy(desc(sql`sum(${studySessions.minutes})`)),
    db()
      .select({
        id: announcements.id,
        title: announcements.title,
        institution: announcements.institution,
        sourceUrl: announcements.sourceUrl,
        firstSeenAt: announcements.firstSeenAt,
        readAt: announcementStates.readAt,
      })
      .from(announcements)
      .leftJoin(announcementStates, and(eq(announcementStates.announcementId, announcements.id), eq(announcementStates.userId, user.id)))
      .where(or(isNull(announcementStates.readAt), isNull(announcementStates.userId)))
      .orderBy(desc(announcements.firstSeenAt))
      .limit(3),
  ]);

  const active = apps.filter((a) => !SETTLED_STATUSES.has(a.status) || a.status === "Submitted" || a.status === "Under review");
  const pendingDocuments = apps
    .filter((a) => !SETTLED_STATUSES.has(a.status))
    .reduce((sum, a) => sum + (a.requirementsTotal - a.requirementsDone), 0);

  const deadlines: Deadline[] = [];
  for (const a of apps) {
    const name = a.category === "cet" && a.program ? a.program : a.institution;
    const href = `/applications/${a.id}`;
    const open = !SETTLED_STATUSES.has(a.status);
    if (a.deadline && open && a.deadline >= addDays(today, -30)) {
      deadlines.push({ id: `${a.id}-d`, title: name, label: a.category === "scholarship" ? "Scholarship deadline" : "Application deadline", date: a.deadline, href });
    }
    if (a.examDate && a.examDate >= today) deadlines.push({ id: `${a.id}-e`, title: name, label: "Entrance exam", date: a.examDate, href });
    if (a.opensOn && a.opensOn >= today && open) deadlines.push({ id: `${a.id}-o`, title: name, label: "Applications open", date: a.opensOn, href });
    /* Dates from the deadline tracker fill in where the student has not entered their own. */
    const t = a.tracked;
    if (t && open) {
      if (!a.deadline && t.deadline && t.deadline.date >= today) deadlines.push({ id: `${a.id}-td`, title: name, label: `${t.deadline.label} (tracked)`, date: t.deadline.date, href });
      if (!a.deadline && t.next && t.next.kind === "deadline" && t.next.date !== t.deadline?.date) {
        deadlines.push({ id: `${a.id}-tn`, title: name, label: `${t.next.label} (tracked)`, date: t.next.date, href });
      }
      if (!a.examDate && t.exam) deadlines.push({ id: `${a.id}-te`, title: name, label: `${t.exam.label} (tracked)`, date: t.exam.date, href });
    }
  }
  deadlines.sort((a, b) => a.date.localeCompare(b.date));

  /* Today's priorities: at most six, most pressing first. */
  const priorities: Priority[] = [];
  for (const t of openTasks.filter((t) => t.dueDate && t.dueDate < today).slice(0, 2)) {
    priorities.push({ id: `t-${t.id}`, taskId: t.id, title: t.title, detail: `${Math.abs(daysBetween(today, t.dueDate as string))} days overdue`, href: "/tasks", tone: "red" });
  }
  for (const a of apps) {
    const deadline = a.deadline ?? a.tracked?.deadline?.date ?? null;
    if (SETTLED_STATUSES.has(a.status) || !deadline) continue;
    const left = daysBetween(today, deadline);
    if (left < 0 || left > 7) continue;
    const name = a.category === "cet" && a.program ? a.program : a.institution;
    const missing = a.requirementsTotal - a.requirementsDone;
    priorities.push({
      id: `a-${a.id}`,
      title: missing > 0 ? `Finish ${missing} ${missing === 1 ? "requirement" : "requirements"} for ${name}` : `Submit your ${name} application`,
      detail: left === 0 ? "Due today" : left === 1 ? "Due tomorrow" : `Due in ${left} days`,
      href: `/applications/${a.id}`,
      tone: left <= 2 ? "red" : "amber",
    });
  }
  for (const t of openTasks.filter((t) => t.dueDate === today)) {
    priorities.push({ id: `t-${t.id}`, taskId: t.id, title: t.title, detail: `${t.category} · due today`, href: "/tasks", tone: t.priority === "high" ? "amber" : "neutral" });
  }
  for (const e of todayEvents) {
    priorities.push({ id: `e-${e.id}`, title: e.title, detail: e.kind === "review" ? "Review session today" : "On your calendar today", href: "/calendar", tone: "blue" });
  }
  const isStudyDay = user.profile.studyDays.length === 0 || user.profile.studyDays.includes(weekday(today));
  const remaining = study.goalMinutes - study.todayMinutes;
  if (isStudyDay && remaining > 0 && !todayEvents.some((e) => e.kind === "review")) {
    const subject = weekSubjects.at(-1)?.name;
    priorities.push({
      id: "study",
      title: study.todayMinutes > 0 ? `Review for ${remaining} more minutes` : `Review ${subject ? `${subject} ` : ""}for ${study.goalMinutes} minutes`,
      detail: study.todayMinutes > 0 ? `${study.todayMinutes} of ${study.goalMinutes} minutes done today` : "Today is one of your study days",
      href: "/focus",
      tone: "blue",
    });
  }

  return {
    stats: {
      applications: active.filter((a) => a.category === "college").length,
      scholarships: active.filter((a) => a.category === "scholarship").length,
      exams: apps.filter((a) => a.category === "cet" && (!a.examDate || a.examDate >= today) && !["Rejected", "Closed", "Accepted"].includes(a.status)).length,
      deadlines: deadlines.filter((d) => d.date >= today && d.date <= addDays(today, 30) && d.label !== "Applications open").length,
      pendingDocuments,
      tasksToday: openTasks.filter((t) => t.dueDate === today).length,
    },
    priorities: priorities.slice(0, 6),
    morePriorities: Math.max(0, priorities.length - 6),
    deadlines: deadlines.slice(0, 7),
    study,
    weekSubjects,
    updates: latestUpdates,
    hasAnyApplication: apps.length > 0,
  };
}
