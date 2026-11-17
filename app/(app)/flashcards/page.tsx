import type { Metadata } from "next";
import { Suspense } from "react";
import { DeckList } from "@/components/flashcards/deck-list";
import { PageHeader } from "@/components/ui/primitives";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDecks, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const user = await requireOnboardedUser();
  const [decks, subjects, documents] = await Promise.all([getDecks(user), getSubjectOptions(user.id), getStudyDocuments(user)]);

  return (
    <>
      <PageHeader title="Flashcards" description="Decks you review with spaced repetition. Cards you struggle with come back sooner." />
      <Suspense>
        <DeckList
          decks={decks.map((d) => ({ id: d.id, name: d.name, description: d.description, subject: d.subject, total: d.total, due: d.due, learned: d.learned }))}
          subjects={subjects}
          documents={documents}
          aiReady={aiReady()}
        />
      </Suspense>
    </>
  );
}
