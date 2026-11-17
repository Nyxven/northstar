import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationsBrowser } from "@/components/applications/browser";
import { PageHeader } from "@/components/ui/primitives";
import { getApplications, statusOptions } from "@/lib/admissions";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const user = await requireOnboardedUser();
  const applications = await getApplications(user, { includeArchived: true });
  const active = applications.filter((a) => !a.archived);
  const attention = active.filter((a) => a.needsAttention).length;

  return (
    <>
      <PageHeader
        title="Applications"
        description={
          active.length === 0
            ? "Universities, entrance exams, scholarships and other opportunities, all in one tracker."
            : `${plural(active.length, "entry", "entries")} tracked${attention ? ` · ${attention} need${attention === 1 ? "s" : ""} attention in the next two weeks` : ""}.`
        }
      />
      <Suspense>
        <ApplicationsBrowser applications={applications} statuses={statusOptions(user)} today={user.today} scope="all" />
      </Suspense>
    </>
  );
}
