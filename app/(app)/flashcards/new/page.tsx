import type { Metadata } from "next";
import { SetEditor } from "@/components/flashcards/set-editor";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getStudyDocuments, getSubjectOptions } from "@/lib/flashcards";

export const metadata: Metadata = { title: "New flashcard set" };

export default async function NewSetPage() {
  const user = await requireOnboardedUser();
  const [subjects, documents] = await Promise.all([getSubjectOptions(user.id), getStudyDocuments(user)]);
  return <SetEditor subjects={subjects} documents={documents} aiReady={aiReady()} />;
}
