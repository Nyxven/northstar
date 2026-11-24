import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DeadlineTracker, type TrackerRow } from "@/components/applications/tracker";
import { PageHeader } from "@/components/ui/primitives";
import { getApplications } from "@/lib/admissions";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { matchSource, periodStatus, trackedSources } from "@/lib/periods";
import { getPeriods, trackerReady } from "@/lib/tracker";

export const metadata: Metadata = { title: "Deadline tracker" };

export default async function TrackerPage() {
  const user = await requireOnboardedUser();
  const [periods, apps] = await Promise.all([getPeriods(), getApplications(user)]);

  const mine = new Map<string, string>();
  for (const app of apps) {
    const key = matchSource(app);
    if (key && !mine.has(key)) mine.set(key, app.id);
  }

  const rows: TrackerRow[] = trackedSources().map((source) => {
    const period = periods.get(source.key) ?? null;
    const status = periodStatus(period, user.today);
    return {
      key: source.key,
      name: source.name,
      short: source.short,
      exam: source.exam ?? null,
      kind: source.kind,
      website: source.website,
      period,
      state: status.state,
      daysLeft: status.daysLeft,
      next: status.next,
      applicationId: mine.get(source.key) ?? null,
    };
  });

  return (
    <>
      <Link href="/applications" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Applications
      </Link>
      <PageHeader
        title="Deadline tracker"
        description="Application periods for AY 2027-2028, checked every morning on each school's own website. Dates you enter on an application always take priority."
      />
      <DeadlineTracker rows={rows} today={user.today} ready={trackerReady()} />
    </>
  );
}
