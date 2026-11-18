import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewPlanForm } from "@/components/plans/new-plan";
import { PageHeader } from "@/components/ui/primitives";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDecks, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "New study plan" };

export default async function NewPlanPage({ searchParams }: { searchParams: Promise<{ topics?: string; title?: string }> }) {
  const { topics, title } = await searchParams;
  const user = await requireOnboardedUser();
  const [documents, decks, subjects] = await Promise.all([getStudyDocuments(user), getDecks(user), getSubjectOptions(user.id)]);
  return (
    <>
      <Link href="/plans" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Study plans
      </Link>
      <PageHeader
        title="Make a study plan"
        description="Tell Lumi what you're studying for and when. You get a day-by-day plan of lessons, flashcards, quizzes and practice tests."
      />
      <NewPlanForm
        aiReady={aiReady()}
        documents={documents}
        decks={decks.filter((d) => d.total >= 3).map((d) => ({ id: d.id, name: d.name }))}
        subjects={subjects}
        studyDays={user.profile.studyDays}
        today={user.today}
        initialTopics={topics?.slice(0, 200)}
        initialTitle={title?.slice(0, 100)}
      />
    </>
  );
}
