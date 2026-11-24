import "server-only";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { DEFAULT_STATUSES, REQUIREMENT_DONE, SETTLED_STATUSES } from "@/lib/constants";
import type { CurrentUser } from "@/lib/auth/guard";
import { daysBetween } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, documents, requirements, tasks } from "@/lib/db/schema";
import { matchSource, nextExam, periodStatus, relevantDeadline, relevantMilestones, trackedSources, type Period, type PeriodMilestone, type PeriodState } from "@/lib/periods";
import { getPeriods } from "@/lib/tracker";

/** What the deadline tracker knows about the school an application is for. */
export type TrackedInfo = {
  key: string;
  school: string;
  state: PeriodState;
  daysLeft: number | null;
  cycle: string | null;
  opensOn: string | null;
  deadline: { date: string; label: string } | null;
  /** The next cut-off that applies to this entry, e.g. a payment deadline for an earlier test date. */
  next: PeriodMilestone | null;
  exam: PeriodMilestone | null;
  milestones: PeriodMilestone[];
  sourceUrl: string | null;
  sourceName: string | null;
  verification: "official" | "unverified";
  note: string | null;
  checkedAt: string | null;
};

export function trackedInfo(app: { institution: string; program: string | null; organization: string | null; category: string }, periods: Map<string, Period>, today: string): TrackedInfo | null {
  const key = matchSource(app);
  if (!key) return null;
  const period = periods.get(key);
  const school = trackedSources().find((s) => s.key === key);
  const status = periodStatus(period, today);
  const deadline = relevantDeadline(period, app.category);
  const daysLeft = deadline ? daysBetween(today, deadline.date) : status.daysLeft;
  return {
    key,
    school: school?.short ?? key,
    state: status.state,
    daysLeft: daysLeft !== null && daysLeft >= 0 ? daysLeft : null,
    cycle: period?.cycle ?? null,
    opensOn: period?.opensOn ?? null,
    deadline,
    next: relevantMilestones(period, app.category, school?.kind ?? "school").find((m) => m.kind === "deadline" && m.date >= today) ?? null,
    exam: nextExam(period, today),
    milestones: period ? [...period.milestones].sort((a, b) => a.date.localeCompare(b.date)) : [],
    sourceUrl: period?.sourceUrl ?? school?.website ?? null,
    sourceName: period?.sourceName ?? null,
    verification: period?.verification ?? "official",
    note: period?.note ?? null,
    checkedAt: period?.checkedAt ?? null,
  };
}

export type ApplicationSummary = {
  id: string;
  category: string;
  institution: string;
  program: string | null;
  applicationType: string | null;
  status: string;
  opensOn: string | null;
  deadline: string | null;
  examDate: string | null;
  website: string | null;
  organization: string | null;
  coverage: string | null;
  archived: boolean;
  requirementsTotal: number;
  requirementsDone: number;
  /** The next date that matters: the deadline, else the exam date; tracked dates fill in where none are entered. */
  nextDate: string | null;
  /** What nextDate is, e.g. "Deadline" or "Payment deadline for the 6 December USTET". */
  nextLabel: string | null;
  /** True when nextDate comes from the deadline tracker rather than the student. */
  nextTracked: boolean;
  tracked: TrackedInfo | null;
  /** Needs the student's attention: open work with a date coming up or passed. */
  needsAttention: boolean;
};

export function statusOptions(user: CurrentUser): string[] {
  return [...new Set([...DEFAULT_STATUSES, ...user.profile.customStatuses])];
}

export async function getApplications(user: CurrentUser, options: { includeArchived?: boolean } = {}) {
  const periodsPromise = getPeriods();
  const rows = await db()
    .select({
      app: applications,
      total: sql<number>`(select count(*)::int from ${requirements} r where r.application_id = "applications"."id")`,
      done: sql<number>`(select count(*)::int from ${requirements} r where r.application_id = "applications"."id" and r.status in ('completed','submitted'))`,
    })
    .from(applications)
    .where(
      options.includeArchived
        ? eq(applications.userId, user.id)
        : and(eq(applications.userId, user.id), isNull(applications.archivedAt)),
    )
    .orderBy(sql`${applications.deadline} asc nulls last`, asc(applications.institution));

  const periods = await periodsPromise;
  return rows.map(({ app, total, done }): ApplicationSummary => {
    const settled = SETTLED_STATUSES.has(app.status);
    const tracked = trackedInfo(app, periods, user.today);
    const own = [
      { date: app.deadline, label: "Deadline" },
      { date: app.examDate, label: "Exam" },
    ].filter((d): d is { date: string; label: string } => Boolean(d.date));
    const ownUpcoming = own.filter((d) => d.date >= user.today).sort((a, b) => a.date.localeCompare(b.date));
    /* Tracked dates only stand in for dates the student has not entered. */
    const trackedUpcoming = [
      ...(!app.deadline && tracked?.deadline && tracked.deadline.date >= user.today ? [{ date: tracked.deadline.date, label: tracked.deadline.label }] : []),
      ...(!app.deadline && tracked?.next && tracked.next.kind === "deadline" ? [{ date: tracked.next.date, label: tracked.next.label }] : []),
      ...(!app.examDate && tracked?.exam ? [{ date: tracked.exam.date, label: tracked.exam.label }] : []),
    ].sort((a, b) => a.date.localeCompare(b.date));
    const pick = ownUpcoming[0] ?? trackedUpcoming[0] ?? own[0] ?? null;
    const nextTracked = !ownUpcoming[0] && Boolean(trackedUpcoming[0]);
    const nextDate = pick?.date ?? null;
    const effectiveDeadline = app.deadline ?? tracked?.deadline?.date ?? null;
    const daysLeft = effectiveDeadline ? daysBetween(user.today, effectiveDeadline) : null;
    return {
      id: app.id,
      category: app.category,
      institution: app.institution,
      program: app.program,
      applicationType: app.applicationType,
      status: app.status,
      opensOn: app.opensOn,
      deadline: app.deadline,
      examDate: app.examDate,
      website: app.website,
      organization: app.organization,
      coverage: app.coverage,
      archived: Boolean(app.archivedAt),
      requirementsTotal: total,
      requirementsDone: done,
      nextDate,
      nextLabel: pick?.label ?? null,
      nextTracked,
      tracked,
      needsAttention: !settled && !app.archivedAt && daysLeft !== null && daysLeft >= 0 && daysLeft <= 14,
    };
  });
}

export async function getApplicationDetail(user: CurrentUser, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await db()
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, user.id)))
    .limit(1);
  const application = rows[0];
  if (!application) return null;

  const [reqs, docs, linkedTasks] = await Promise.all([
    db()
      .select()
      .from(requirements)
      .where(and(eq(requirements.applicationId, id), eq(requirements.userId, user.id)))
      .orderBy(asc(requirements.createdAt), asc(requirements.name)),
    db()
      .select({
        id: documents.id,
        name: documents.name,
        category: documents.category,
        contentType: documents.contentType,
        sizeBytes: documents.sizeBytes,
        applicationId: documents.applicationId,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .where(and(eq(documents.userId, user.id), sql`${documents.uploadedAt} is not null`))
      .orderBy(desc(documents.createdAt)),
    db()
      .select()
      .from(tasks)
      .where(and(eq(tasks.applicationId, id), eq(tasks.userId, user.id)))
      .orderBy(sql`${tasks.completedAt} asc nulls first`, sql`${tasks.dueDate} asc nulls last`),
  ]);

  return { application, requirements: reqs, documents: docs, tasks: linkedTasks };
}

export function requirementProgress(list: { status: string }[]) {
  const done = list.filter((r) => REQUIREMENT_DONE.has(r.status)).length;
  return { done, total: list.length, percent: list.length ? (done / list.length) * 100 : 0 };
}
