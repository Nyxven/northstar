import type { Metadata } from "next";
import { StudyTracker } from "@/components/study/tracker";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getRecentSessions, getStudyOverview, getSubjectsWithTopics } from "@/lib/study";

export const metadata: Metadata = { title: "Study tracker" };

export default async function StudyPage() {
  const user = await requireOnboardedUser();
  const [overview, subjects, sessions] = await Promise.all([
    getStudyOverview(user),
    getSubjectsWithTopics(user.id),
    getRecentSessions(user),
  ]);

  return (
    <>
      <PageHeader title="Study tracker" description="Your subjects, review progress and consistency. Small, regular sessions beat long cramming." />
      <StudyTracker overview={overview} subjects={subjects} sessions={sessions} studyDays={user.profile.studyDays} today={user.today} />
    </>
  );
}
