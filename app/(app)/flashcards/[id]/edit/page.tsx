import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetEditor } from "@/components/flashcards/set-editor";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDeck, getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Edit set" };

export default async function EditSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const [data, subjects, documents] = await Promise.all([getDeck(user, id), getSubjectOptions(user.id), getStudyDocuments(user)]);
  if (!data) notFound();
  return (
    <SetEditor
      key={data.deck.id}
      deck={{ id: data.deck.id, name: data.deck.name, description: data.deck.description, subjectId: data.deck.subjectId }}
      initialCards={data.cards.map((c) => ({ id: c.id, front: c.front, back: c.back }))}
      subjects={subjects}
      documents={documents}
      aiReady={aiReady()}
    />
  );
}
