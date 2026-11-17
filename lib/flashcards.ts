import "server-only";
import { and, asc, desc, eq, isNotNull, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { cards, decks, documents, subjects } from "@/lib/db/schema";

export async function getDecks(user: CurrentUser) {
  const now = new Date();
  return db()
    .select({
      id: decks.id,
      name: decks.name,
      description: decks.description,
      subject: subjects.name,
      updatedAt: decks.updatedAt,
      total: sql<number>`(select count(*)::int from ${cards} c where c.deck_id = "flashcard_decks"."id")`,
      due: sql<number>`(select count(*)::int from ${cards} c where c.deck_id = "flashcard_decks"."id" and (c.reps = 0 or c.due_at <= ${now.toISOString()}))`,
      learned: sql<number>`(select count(*)::int from ${cards} c where c.deck_id = "flashcard_decks"."id" and c.reps >= 2)`,
    })
    .from(decks)
    .leftJoin(subjects, eq(subjects.id, decks.subjectId))
    .where(eq(decks.userId, user.id))
    .orderBy(desc(decks.updatedAt));
}

export async function getDeck(user: CurrentUser, deckId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(deckId)) return null;
  const rows = await db()
    .select()
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, user.id)))
    .limit(1);
  const deck = rows[0];
  if (!deck) return null;
  const deckCards = await db()
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), eq(cards.userId, user.id)))
    .orderBy(asc(cards.position), asc(cards.createdAt));
  return { deck, cards: deckCards };
}

/** PDF and TXT documents the user can generate from. */
export async function getStudyDocuments(user: CurrentUser) {
  return db()
    .select({ id: documents.id, name: documents.name })
    .from(documents)
    .where(
      and(
        eq(documents.userId, user.id),
        isNotNull(documents.uploadedAt),
        sql`${documents.contentType} in ('application/pdf','text/plain')`,
      ),
    )
    .orderBy(desc(documents.createdAt))
    .limit(50);
}

export async function getSubjectOptions(userId: string) {
  return db().select({ id: subjects.id, name: subjects.name }).from(subjects).where(eq(subjects.userId, userId)).orderBy(subjects.name);
}
