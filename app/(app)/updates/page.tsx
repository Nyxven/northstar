import type { Metadata } from "next";
import { and, desc, eq, gte } from "drizzle-orm";
import { UpdatesFeed } from "@/components/updates/feed";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { timeAgo } from "@/lib/dates";
import { db } from "@/lib/db";
import { announcementStates, announcements } from "@/lib/db/schema";
import { lastMonitorRun, monitorReady, SOCIAL_SOURCES } from "@/lib/monitor";
import { trackedSources } from "@/lib/periods";
import { closingSoon, getPeriods } from "@/lib/tracker";

export const metadata: Metadata = { title: "Updates" };

export default async function UpdatesPage() {
  const user = await requireOnboardedUser();
  const since = new Date(Date.now() - 120 * 86_400_000);
  const [rows, run, periods] = await Promise.all([
    db()
      .select({ a: announcements, saved: announcementStates.saved, readAt: announcementStates.readAt })
      .from(announcements)
      .leftJoin(announcementStates, and(eq(announcementStates.announcementId, announcements.id), eq(announcementStates.userId, user.id)))
      .where(gte(announcements.firstSeenAt, since))
      .orderBy(desc(announcements.firstSeenAt))
      .limit(150),
    lastMonitorRun(),
    getPeriods(),
  ]);
  const names = new Map(trackedSources().map((s) => [s.key, s.exam ? `${s.short} (${s.exam})` : s.short]));
  const closing = closingSoon(periods, user.today).map(({ period, status }) => ({
    name: names.get(period.key) ?? period.key,
    date: period.closesOn as string,
    daysLeft: status.daysLeft ?? 0,
  }));

  return (
    <>
      <PageHeader title="Admissions updates" description="New announcements from Philippine universities and scholarship providers, each linked to its source." />
      <UpdatesFeed
        today={user.today}
        searchReady={monitorReady()}
        lastRun={run?.finishedAt ? timeAgo(run.finishedAt) : null}
        followed={SOCIAL_SOURCES.map((s) => ({ name: s.name, url: s.url }))}
        closing={closing}
        items={rows.map(({ a, saved, readAt }) => ({
          id: a.id,
          title: a.title,
          institution: a.institution,
          category: a.category,
          summary: a.summary,
          eligibility: a.eligibility,
          announcedOn: a.announcedOn,
          deadline: a.deadline,
          deadlineEvidence: a.deadlineEvidence,
          sourceUrl: a.sourceUrl,
          sourceName: a.sourceName,
          sourceType: a.sourceType,
          verification: a.verification,
          lastVerified: timeAgo(a.lastVerifiedAt),
          saved: Boolean(saved),
          read: Boolean(readAt),
        }))}
      />
    </>
  );
}
