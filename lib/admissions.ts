import "server-only";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { DEFAULT_STATUSES, REQUIREMENT_DONE, SETTLED_STATUSES } from "@/lib/constants";
import type { CurrentUser } from "@/lib/auth/guard";
import { daysBetween } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, documents, requirements, tasks } from "@/lib/db/schema";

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
  /** The next date that matters: the deadline, else the exam date. */
  nextDate: string | null;
  /** Needs the student's attention: open work with a date coming up or passed. */
  needsAttention: boolean;
};

export function statusOptions(user: CurrentUser): string[] {
  return [...new Set([...DEFAULT_STATUSES, ...user.profile.customStatuses])];
}

export async function getApplications(user: CurrentUser, options: { includeArchived?: boolean } = {}) {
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

  return rows.map(({ app, total, done }): ApplicationSummary => {
    const settled = SETTLED_STATUSES.has(app.status);
    const upcoming = [app.deadline, app.examDate].filter((d): d is string => Boolean(d) && (d as string) >= user.today).sort();
    const nextDate = upcoming[0] ?? app.deadline ?? app.examDate ?? null;
    const daysLeft = app.deadline ? daysBetween(user.today, app.deadline) : null;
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
      needsAttention: !settled && !app.archivedAt && daysLeft !== null && daysLeft <= 14,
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
