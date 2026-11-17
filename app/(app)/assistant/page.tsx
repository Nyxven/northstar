import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { AssistantChat } from "@/components/assistant/chat";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { greetingName } from "@/lib/constants";
import { timeAgo } from "@/lib/dates";
import { db } from "@/lib/db";
import { conversations } from "@/lib/db/schema";
import { getStudyDocuments } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Assistant" };

export default async function AssistantPage() {
  const user = await requireOnboardedUser();
  const [rows, documents] = await Promise.all([
    db().select().from(conversations).where(eq(conversations.userId, user.id)).orderBy(desc(conversations.updatedAt)).limit(40),
    getStudyDocuments(user),
  ]);

  return (
    <AssistantChat
      aiReady={aiReady()}
      displayName={greetingName(user.displayName)}
      documents={documents}
      conversations={rows.map((c) => ({ id: c.id, title: c.title, ago: timeAgo(c.updatedAt) }))}
    />
  );
}
