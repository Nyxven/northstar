import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeckEditor } from "@/components/flashcards/deck-editor";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDeck, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Deck" };

export default async function DeckPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ plan?: string }> }) {
  const [{ id }, { plan }] = await Promise.all([params, searchParams]);
  const user = await requireOnboardedUser();
  const [data, subjects, documents] = await Promise.all([getDeck(user, id), getSubjectOptions(user.id), getStudyDocuments(user)]);
  if (!data) notFound();
  const now = Date.now();

  return (
    <DeckEditor
      deck={{ id: data.deck.id, name: data.deck.name, description: data.deck.description, subjectId: data.deck.subjectId }}
      cards={data.cards.map((c) => ({ id: c.id, front: c.front, back: c.back, due: c.reps === 0 || c.dueAt.getTime() <= now, intervalDays: c.intervalDays, reps: c.reps }))}
      subjects={subjects}
      documents={documents}
      aiReady={aiReady()}
      planItemId={plan && /^[0-9a-f-]{36}$/i.test(plan) ? plan : undefined}
    />
  );
}
