import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ActionError } from "@/lib/action";
import { AI_NOT_CONFIGURED, aiReady } from "@/lib/ai";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { cards, decks } from "@/lib/db/schema";
import { clip, getDocumentText } from "@/lib/document-text";
import { rateLimit } from "@/lib/rate-limit";

/** Where the content for generated flashcards or a quiz comes from. */
export const materialSchema = z.discriminatedUnion("source", [
  z.object({ source: z.literal("topic"), topic: z.string().trim().min(2, "Enter a topic.").max(200) }),
  z.object({
    source: z.literal("text"),
    text: z.string().trim().min(40, "Paste at least a few sentences of notes.").max(60_000, "That is a lot of text. Use up to 60,000 characters at a time."),
    label: z.string().trim().max(160).optional(),
  }),
  z.object({ source: z.literal("document"), documentId: z.string().uuid() }),
  z.object({ source: z.literal("deck"), deckId: z.string().uuid() }),
]);
export type MaterialInput = z.infer<typeof materialSchema>;

export type Material = {
  /** "topic": the model writes from general knowledge. "notes": it must stick to the supplied material. */
  kind: "topic" | "notes";
  label: string;
  content: string;
};

const PROMPT_BUDGET = 14_000;

export async function resolveMaterial(user: CurrentUser, input: MaterialInput): Promise<Material> {
  if (input.source === "topic") return { kind: "topic", label: input.topic, content: input.topic };
  if (input.source === "text") return { kind: "notes", label: input.label || "Your notes", content: clip(input.text, PROMPT_BUDGET) };
  if (input.source === "document") {
    const doc = await getDocumentText(user.id, input.documentId);
    return { kind: "notes", label: doc.name, content: clip(doc.text, PROMPT_BUDGET) };
  }
  const deckRows = await db()
    .select({ id: decks.id, name: decks.name })
    .from(decks)
    .where(and(eq(decks.id, input.deckId), eq(decks.userId, user.id)))
    .limit(1);
  const deck = deckRows[0];
  if (!deck) throw new ActionError("That deck no longer exists.");
  const deckCards = await db()
    .select({ front: cards.front, back: cards.back })
    .from(cards)
    .where(and(eq(cards.deckId, deck.id), eq(cards.userId, user.id)))
    .orderBy(cards.position)
    .limit(150);
  if (deckCards.length < 3) throw new ActionError("That deck needs at least 3 cards to make a quiz from.");
  return {
    kind: "notes",
    label: deck.name,
    content: clip(deckCards.map((c) => `Q: ${c.front}\nA: ${c.back}`).join("\n\n"), PROMPT_BUDGET),
  };
}

/** Shared guard for every AI generation: configured, and within the per-user hourly allowance. */
export async function assertAiAllowed(user: CurrentUser, bucket: string, perHour: number) {
  if (!aiReady()) throw new ActionError(AI_NOT_CONFIGURED);
  if (!(await rateLimit(`ai:${bucket}:${user.id}`, perHour, 3600))) {
    throw new ActionError("You have reached this hour's limit for AI generation. Please try again a little later.");
  }
}

export function studentContext(user: CurrentUser) {
  const p = user.profile;
  const parts = [
    p.gradeLevel ? `${p.gradeLevel} student` : "senior high school student",
    p.strand && p.strand !== "Not sure yet" ? `${p.strand} strand` : null,
    "in the Philippines",
    p.targetCourse ? `aiming for ${p.targetCourse}` : null,
  ].filter(Boolean);
  return parts.join(", ");
}
