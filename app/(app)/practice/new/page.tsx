import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PracticeBuilder } from "@/components/practice/builder";
import { PageHeader } from "@/components/ui/primitives";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDecks, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "New practice test" };

export default async function NewPracticePage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const user = await requireOnboardedUser();
  const [documents, decks, subjects] = await Promise.all([getStudyDocuments(user), getDecks(user), getSubjectOptions(user.id)]);
  return (
    <>
      <Link href="/practice" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Practice tests
      </Link>
      <PageHeader title="Create a practice test" description="Pick what it covers, how long it is and which kinds of questions. Lumi writes it like a real exam." />
      <PracticeBuilder
        aiReady={aiReady()}
        documents={documents}
        decks={decks.filter((d) => d.total >= 3).map((d) => ({ id: d.id, name: d.name }))}
        subjects={subjects}
        initialTopic={topic?.slice(0, 200)}
      />
    </>
  );
}
