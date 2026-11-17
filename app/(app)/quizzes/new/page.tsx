import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuizBuilder } from "@/components/quizzes/quiz-builder";
import { PageHeader } from "@/components/ui/primitives";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDecks, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "New quiz" };

export default async function NewQuizPage({ searchParams }: { searchParams: Promise<{ deck?: string }> }) {
  const { deck } = await searchParams;
  const user = await requireOnboardedUser();
  const [documents, decks, subjects] = await Promise.all([getStudyDocuments(user), getDecks(user), getSubjectOptions(user.id)]);
  const usableDecks = decks.filter((d) => d.total >= 3).map((d) => ({ id: d.id, name: d.name }));

  return (
    <>
      <Link href="/quizzes" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Quizzes
      </Link>
      <PageHeader title="Generate a quiz" description="Pick your source, how many questions and which kinds." />
      <QuizBuilder
        aiReady={aiReady()}
        documents={documents}
        decks={usableDecks}
        subjects={subjects}
        initialDeckId={usableDecks.some((d) => d.id === deck) ? deck : undefined}
      />
    </>
  );
}
