import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationDetail } from "@/components/applications/detail";
import { getApplicationDetail, statusOptions, trackedInfo } from "@/lib/admissions";
import { requireOnboardedUser } from "@/lib/auth/guard";
import type { Category } from "@/lib/constants";
import { getApplicationOptions } from "@/lib/queries";
import { getPeriods } from "@/lib/tracker";

export const metadata: Metadata = { title: "Application" };

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const [detail, applicationOptions, periods] = await Promise.all([getApplicationDetail(user, id), getApplicationOptions(user.id), getPeriods()]);
  if (!detail) notFound();
  const a = detail.application;

  return (
    <ApplicationDetail
      application={{
        id: a.id,
        category: a.category as Category,
        institution: a.institution,
        program: a.program,
        applicationType: a.applicationType,
        status: a.status,
        opensOn: a.opensOn,
        deadline: a.deadline,
        examDate: a.examDate,
        website: a.website,
        links: a.links,
        notes: a.notes,
        organization: a.organization,
        eligibility: a.eligibility,
        coverage: a.coverage,
        archived: Boolean(a.archivedAt),
      }}
      requirements={detail.requirements.map((r) => ({ id: r.id, name: r.name, status: r.status, dueDate: r.dueDate, documentId: r.documentId }))}
      documents={detail.documents.map((d) => ({ id: d.id, name: d.name, category: d.category, applicationId: d.applicationId }))}
      tasks={detail.tasks.map((t) => ({ id: t.id, title: t.title, dueDate: t.dueDate, done: Boolean(t.completedAt), priority: t.priority }))}
      tracked={trackedInfo(a, periods, user.today)}
      statuses={statusOptions(user)}
      today={user.today}
      taskContext={{ today: user.today, applications: applicationOptions }}
    />
  );
}
