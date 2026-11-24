"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { AiError, generateJson } from "@/lib/ai";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { cardReviews, cards, decks, subjects } from "@/lib/db/schema";
import { assertAiAllowed, materialSchema, resolveMaterial, studentContext } from "@/lib/material";
import { schedule } from "@/lib/srs";
import { recordStudySession } from "@/lib/study";

const uuid = z.string().uuid();
const cardText = (label: string) => z.string().trim().min(1, `The ${label} of a card cannot be empty.`).max(2000, `Keep the ${label} under 2,000 characters.`);
const cardSchema = z.object({ front: cardText("front"), back: cardText("back") });

async function requireDeck(user: CurrentUser, deckId: string) {
  const rows = await db()
    .select()
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, user.id)))
    .limit(1);
  if (!rows[0]) throw new ActionError("That deck no longer exists.");
  return rows[0];
}

async function nextPosition(deckId: string) {
  const rows = await db()
    .select({ max: sql<number>`coalesce(max(${cards.position}), -1)::int` })
    .from(cards)
    .where(eq(cards.deckId, deckId));
  return (rows[0]?.max ?? -1) + 1;
}

const deckSchema = z.object({
  id: uuid.optional(),
  name: z.string().trim().min(1, "Give the deck a name.").max(100),
  description: z.string().trim().max(400).nullable().optional(),
  subjectId: uuid.nullable().optional(),
  /** Cards to add right away, e.g. an AI-generated set the student reviewed. */
  cards: z.array(cardSchema).max(60).optional(),
});

export const saveDeck = authed(deckSchema, async (user, input) => {
  let subjectId: string | null = null;
  if (input.subjectId) {
    const owned = await db()
      .select({ id: subjects.id })
      .from(subjects)
      .where(and(eq(subjects.id, input.subjectId), eq(subjects.userId, user.id)))
      .limit(1);
    subjectId = owned[0] ? input.subjectId : null;
  }
  const values = { name: input.name, description: input.description || null, subjectId, updatedAt: new Date() };

  let id = input.id;
  if (id) {
    await requireDeck(user, id);
    await db()
      .update(decks)
      .set(values)
      .where(and(eq(decks.id, id), eq(decks.userId, user.id)));
  } else {
    const created = await db()
      .insert(decks)
      .values({ ...values, userId: user.id })
      .returning({ id: decks.id });
    id = created[0]?.id as string;
  }
  if (input.cards?.length) {
    const start = await nextPosition(id);
    await db()
      .insert(cards)
      .values(input.cards.map((c, i) => ({ userId: user.id, deckId: id as string, front: c.front, back: c.back, position: start + i })));
  }
  revalidatePath("/flashcards", "layout");
  return { id };
});

const setSchema = z.object({
  id: uuid.optional(),
  name: z.string().trim().min(1, "Give the set a title.").max(100),
  description: z.string().trim().max(400).nullable().optional(),
  subjectId: uuid.nullable().optional(),
  cards: z
    .array(z.object({ id: uuid.optional(), front: cardText("term"), back: cardText("definition") }))
    .min(1, "Add at least one card with a term and a definition.")
    .max(500, "A set can have up to 500 cards."),
});

/**
 * Saves a whole set from the set editor in one go: the deck details and every
 * card in order. Cards removed in the editor are deleted; existing cards keep
 * their review history.
 */
export const saveSet = authed(setSchema, async (user, input) => {
  let subjectId: string | null = null;
  if (input.subjectId) {
    const owned = await db()
      .select({ id: subjects.id })
      .from(subjects)
      .where(and(eq(subjects.id, input.subjectId), eq(subjects.userId, user.id)))
      .limit(1);
    subjectId = owned[0] ? input.subjectId : null;
  }
  const values = { name: input.name, description: input.description || null, subjectId, updatedAt: new Date() };

  let deckId = input.id;
  let existing = new Set<string>();
  if (deckId) {
    await requireDeck(user, deckId);
    await db()
      .update(decks)
      .set(values)
      .where(and(eq(decks.id, deckId), eq(decks.userId, user.id)));
    const rows = await db()
      .select({ id: cards.id })
      .from(cards)
      .where(and(eq(cards.deckId, deckId), eq(cards.userId, user.id)));
    existing = new Set(rows.map((r) => r.id));
  } else {
    const created = await db()
      .insert(decks)
      .values({ ...values, userId: user.id })
      .returning({ id: decks.id });
    deckId = created[0]?.id as string;
  }

  const keep = input.cards.map((c, position) => ({ ...c, position })).filter((c) => c.id && existing.has(c.id));
  const fresh = input.cards.map((c, position) => ({ ...c, position })).filter((c) => !c.id || !existing.has(c.id));
  const keepIds = new Set(keep.map((c) => c.id as string));
  const removed = [...existing].filter((id) => !keepIds.has(id));

  if (removed.length) {
    await db()
      .delete(cards)
      .where(and(eq(cards.deckId, deckId), eq(cards.userId, user.id), inArray(cards.id, removed)));
  }
  if (keep.length) {
    /* One statement for every kept card, rather than one round trip each. */
    const rows = sql.join(
      keep.map((c) => sql`(${c.id}::uuid, ${c.front}, ${c.back}, ${c.position}::int)`),
      sql`, `,
    );
    await db().execute(
      sql`update ${cards} as c set front = v.front, back = v.back, position = v.position from (values ${rows}) as v(id, front, back, position) where c.id = v.id and c.user_id = ${user.id} and c.deck_id = ${deckId}`,
    );
  }
  if (fresh.length) {
    await db()
      .insert(cards)
      .values(fresh.map((c) => ({ userId: user.id, deckId: deckId as string, front: c.front, back: c.back, position: c.position })));
  }
  revalidatePath("/flashcards", "layout");
  return { id: deckId, added: fresh.length, removed: removed.length };
});

export const deleteDeck = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(decks).where(and(eq(decks.id, id), eq(decks.userId, user.id)));
  revalidatePath("/flashcards", "layout");
});

export const saveCard = authed(cardSchema.extend({ id: uuid.optional(), deckId: uuid }), async (user, input) => {
  await requireDeck(user, input.deckId);
  if (input.id) {
    await db()
      .update(cards)
      .set({ front: input.front, back: input.back })
      .where(and(eq(cards.id, input.id), eq(cards.userId, user.id), eq(cards.deckId, input.deckId)));
  } else {
    await db()
      .insert(cards)
      .values({ userId: user.id, deckId: input.deckId, front: input.front, back: input.back, position: await nextPosition(input.deckId) });
  }
  await db().update(decks).set({ updatedAt: new Date() }).where(eq(decks.id, input.deckId));
  revalidatePath("/flashcards", "layout");
});

export const addCards = authed(z.object({ deckId: uuid, cards: z.array(cardSchema).min(1).max(60) }), async (user, input) => {
  await requireDeck(user, input.deckId);
  const start = await nextPosition(input.deckId);
  await db()
    .insert(cards)
    .values(input.cards.map((c, i) => ({ userId: user.id, deckId: input.deckId, front: c.front, back: c.back, position: start + i })));
  await db().update(decks).set({ updatedAt: new Date() }).where(eq(decks.id, input.deckId));
  revalidatePath("/flashcards", "layout");
  return { added: input.cards.length };
});

export const deleteCard = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(cards).where(and(eq(cards.id, id), eq(cards.userId, user.id)));
  revalidatePath("/flashcards", "layout");
});

export const resetDeckProgress = authed(z.object({ deckId: uuid }), async (user, { deckId }) => {
  await requireDeck(user, deckId);
  await db()
    .update(cards)
    .set({ dueAt: new Date(), intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 })
    .where(and(eq(cards.deckId, deckId), eq(cards.userId, user.id)));
  revalidatePath("/flashcards", "layout");
});

/** Records one answer and reschedules the card. */
export const reviewCard = authed(
  z.object({ cardId: uuid, rating: z.enum(["again", "hard", "good", "easy"]) }),
  async (user, { cardId, rating }) => {
    const rows = await db()
      .select()
      .from(cards)
      .where(and(eq(cards.id, cardId), eq(cards.userId, user.id)))
      .limit(1);
    const card = rows[0];
    if (!card) throw new ActionError("That card no longer exists.");
    const next = schedule(card, rating);
    await db()
      .update(cards)
      .set({ dueAt: next.dueAt, intervalDays: next.intervalDays, ease: next.ease, reps: next.reps, lapses: next.lapses })
      .where(eq(cards.id, card.id));
    await db().insert(cardReviews).values({ userId: user.id, cardId: card.id, deckId: card.deckId, rating });
    return { intervalDays: next.intervalDays };
  },
);

/** Called when a study round ends, so the time counts toward the day and the streak. */
export const finishFlashcardSession = authed(
  z.object({ deckId: uuid, seconds: z.number().min(0).max(4 * 3600), reviewed: z.number().int().min(0).max(1000) }),
  async (user, input) => {
    const deck = await requireDeck(user, input.deckId);
    revalidatePath("/", "layout");
    if (input.reviewed < 1 || input.seconds < 45) return null;
    /* Cap the credited time per card so an idle tab cannot inflate study minutes. */
    const minutes = Math.max(1, Math.round(Math.min(input.seconds, input.reviewed * 90) / 60));
    return recordStudySession(user, { kind: "flashcards", minutes, subjectId: deck.subjectId, note: deck.name });
  },
);

const generatedSchema = z.object({
  cards: z
    .array(z.object({ front: z.string().trim().min(1).max(600), back: z.string().trim().min(1).max(1200) }))
    .min(1)
    .max(40),
});

const generateSchema = z.object({
  material: materialSchema,
  count: z.number().int().min(3, "Generate at least 3 cards.").max(30, "Generate at most 30 cards at a time."),
});

/** Returns a draft set of cards for the student to review and edit. Nothing is saved here. */
export const generateFlashcards = authed(generateSchema, async (user, input) => {
  await assertAiAllowed(user, "generate", 25);
  const material = await resolveMaterial(user, input.material);

  const system = [
    `You write study flashcards for a ${studentContext(user)} preparing for college entrance exams.`,
    "Each card tests exactly one idea. The front is a clear question or term; the back is a concise, correct answer (one to three sentences, or a short worked step for maths).",
    "Use plain text only. No markdown, no numbering, no card labels.",
    material.kind === "notes"
      ? "Use ONLY facts found in the supplied material. Do not add outside facts. If the material is too thin for the requested number of cards, return fewer cards."
      : "Cover the most important, exam-relevant ideas of the topic. If you are not certain a fact is correct, leave it out.",
    'Return JSON shaped exactly as {"cards":[{"front":"...","back":"..."}]}.',
  ].join("\n");
  const prompt =
    material.kind === "notes"
      ? `Create up to ${input.count} flashcards from this material.\n\n<material>\n${material.content}\n</material>`
      : `Create ${input.count} flashcards about: ${material.content}`;

  try {
    const result = await generateJson(generatedSchema, { system, prompt, maxTokens: 3500 });
    const seen = new Set<string>();
    const unique = result.cards.filter((c) => {
      const key = c.front.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { cards: unique.slice(0, input.count), label: material.label };
  } catch (error) {
    if (error instanceof AiError) throw new ActionError(error.message);
    throw error;
  }
});
