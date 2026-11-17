import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationsBrowser } from "@/components/applications/browser";
import { ProviderList } from "@/components/applications/provider-list";
import { PageHeader, SectionTitle } from "@/components/ui/primitives";
import { getApplications, statusOptions } from "@/lib/admissions";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { CATALOG_VERIFIED_ON, SCHOLARSHIPS } from "@/lib/catalog";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Scholarships" };

export default async function ScholarshipsPage() {
  const user = await requireOnboardedUser();
  const applications = await getApplications(user, { includeArchived: true });
  const tracked = applications.filter((a) => a.category === "scholarship").map((a) => a.institution);

  return (
    <>
      <PageHeader
        title="Scholarships"
        description="Track each scholarship's requirements, deadline and status alongside your applications."
      />
      <Suspense>
        <ApplicationsBrowser applications={applications} statuses={statusOptions(user)} today={user.today} scope="scholarship" />
      </Suspense>

      <section className="mt-10" aria-labelledby="providers-heading">
        <SectionTitle>
          <span id="providers-heading">Philippine scholarship providers</span>
        </SectionTitle>
        <ProviderList providers={SCHOLARSHIPS} tracked={tracked} verifiedOn={formatDate(CATALOG_VERIFIED_ON)} />
      </section>
    </>
  );
}
