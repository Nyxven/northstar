import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentManager } from "@/components/documents/manager";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate, todayIn } from "@/lib/dates";
import { getDocuments, getRequirementChecklist } from "@/lib/documents";
import { getApplicationOptions } from "@/lib/queries";
import { storageReady } from "@/lib/storage";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage() {
  const user = await requireOnboardedUser();
  const [documents, checklist, applications] = await Promise.all([
    getDocuments(user),
    getRequirementChecklist(user),
    getApplicationOptions(user.id),
  ]);

  return (
    <>
      <PageHeader title="Documents" description="Your application files, stored privately, and a checklist of what each school still needs." />
      <Suspense>
        <DocumentManager
          storageReady={storageReady()}
          today={user.today}
          applications={applications.map((a) => ({ id: a.id, label: a.label }))}
          documents={documents.map((d) => ({
            id: d.id,
            name: d.name,
            category: d.category,
            contentType: d.contentType,
            sizeBytes: d.sizeBytes,
            applicationId: d.applicationId,
            uploaded: formatDate(todayIn(user.timezone, d.createdAt)),
          }))}
          checklist={checklist.map((r) => ({
            id: r.id,
            name: r.name,
            status: r.status,
            documentId: r.documentId,
            applicationId: r.applicationId,
            applicationLabel: r.category === "cet" && r.program ? `${r.program} · ${r.institution}` : r.institution,
            deadline: r.deadline,
          }))}
        />
      </Suspense>
    </>
  );
}
