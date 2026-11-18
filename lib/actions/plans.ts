"use server";

import { and, asc, eq, gte, isNull, lt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { createQuiz } from "@/lib/actions/quizzes";
import { createPracticeTest } from "@/lib/actions/practice";
import { generateFlashcards } from "@/lib/actions/flashcards";
import { AiError, generateJson } from "@/lib/ai";
import { isYmd } from "@/lib/dates";
import { db } from "@/lib/db";
import { cards, decks, studyPlanItems, studyPlans, type PlanTopic } from "@/lib/db/schema";
import { assertAiAllowed, materialSchema, resolveMaterial, studentContext } from "@/lib/material";
import { PLAN_KINDS, assignDates, availableDays, markPlanItemDone, type PlanKind } from "@/lib/plans";

const uuid = z.string().uuid();

const createSchema = z.object({
  title: z.string().trim().min(2, "Name the plan, for example the exam it is for.").max(100),
  subject: z.string().trim().max(80).nullable().optional(),
  examDate: z.string().refine(isYmd, "Pick a valid exam date.").nullable().optional(),
  material: materialSchema,
  dailyMinutes: z.number().int().min(15).max(240),
  studyDays: z.array(z.number().int().min(0).max(6)).min(1, "Pick at least one study day."),
});

const generatedSchema = z.object({
  title: z.string().trim().max(100).optional().default(""),
  topics: z
    .array(z.object({ name: z.string().trim().min(1).max(60), summary: z.string().trim().max(300).optional().default("") }))
    .min(1)
    .max(14),
  sessions: z
    .array(
      z.object({
        topic: z.string().trim().min(1).max(60),
        kind: z.string().trim().max(20),
        title: z.string().trim().min(1).max(120),
        detail: z.string().trim().max(400).optional().default(""),
        minutes: z.number().optional().default(20),
      }),
    )
    .min(2)
    .max(80),
});

/**
 * Builds a day-by-day plan. The AI chooses the topics and the order of activities
 * (learn, recall, revisit, test); the dates are assigned here from the student's
 * study days so they always fit before the exam.
 */
export const createStudyPlan = authed(createSchema, async (user, input) => {
  await assertAiAllowed(user, "plan", 10);
  if (input.examDate && input.examDate <= user.today) throw new ActionError("The exam date needs to be after today.");
  const material = await resolveMaterial(user, input.material);
  const days = availableDays(user.today, input.examDate ?? null, input.studyDays);
  const perDay = input.dailyMinutes >= 90 ? 3 : input.dailyMinutes >= 40 ? 2 : 1;
  const count = Math.max(4, Math.min(36, days.length * perDay));
  const minutesEach = Math.max(10, Math.round(input.dailyMinutes / perDay));

  const system = [
    `You design a study plan for a ${studentContext(user)}. The plan uses active recall and spaced repetition.`,
    "First choose 3 to 10 topics in a sensible learning order. Topic names are short (under 40 characters).",
    "Then list the study sessions in order. Each session has one kind:",
    '- "learn": first contact with a topic; the student is taught it on a whiteboard.',
    '- "flashcards": make and review flashcards on the topic.',
    '- "quiz": a short quiz on one topic.',
    '- "review": revisit an earlier topic from memory a few sessions after learning it (spaced repetition).',
    '- "practice": a practice test over several topics; use topic "Mixed".',
    "Pattern: each topic starts with learn, followed soon by flashcards or quiz. Revisit earlier topics with review 2 to 4 sessions later.",
    "Put a practice test after every 3 or 4 topics, and make the last session a full practice test.",
    `Each session takes about ${minutesEach} minutes. "title" is short and specific; "detail" is one sentence on what to focus on.`,
    material.kind === "notes" ? "Base the topics ONLY on the supplied material." : "",
    'Return JSON: {"title":"...","topics":[{"name":"...","summary":"..."}],"sessions":[{"topic":"...","kind":"...","title":"...","detail":"...","minutes":20}]}',
  ]
    .filter(Boolean)
    .join("\n");
  const prompt = [
    `Plan: "${input.title}"${input.subject ? ` (${input.subject})` : ""}.`,
    input.examDate ? `The exam is on ${input.examDate}; today is ${user.today}.` : `There is no exam date; this covers the next ${days.length} study days.`,
    `Write exactly ${count} sessions.`,
    material.kind === "notes" ? `Material:\n<material>\n${material.content}\n</material>` : `What to cover: ${material.content}`,
  ].join("\n");

  let generated: z.infer<typeof generatedSchema>;
  try {
    generated = await generateJson(generatedSchema, { system, prompt, maxTokens: 6000, timeoutMs: 150_000 });
  } catch (error) {
    if (error instanceof AiError) throw new ActionError(error.message);
    throw error;
  }

  const topics: PlanTopic[] = generated.topics.map((t) => ({ name: t.name, summary: t.summary, mastery: 0 }));
  const sessions = generated.sessions.slice(0, 60).map((s) => ({
    topic: s.topic,
    kind: (PLAN_KINDS as string[]).includes(s.kind) ? (s.kind as PlanKind) : ("review" as PlanKind),
    title: s.title,
    detail: s.detail || null,
    minutes: Math.max(5, Math.min(120, Math.round(s.minutes || minutesEach))),
  }));
  if (sessions.length >= 4 && sessions[sessions.length - 1]?.kind !== "practice") {
    sessions.push({ topic: "Mixed", kind: "practice", title: "Full practice test", detail: "A mixed test over everything in this plan.", minutes: Math.max(30, minutesEach) });
  }

  const created = await db()
    .insert(studyPlans)
    .values({
      userId: user.id,
      title: input.title,
      subject: input.subject || null,
      examDate: input.examDate ?? null,
      dailyMinutes: input.dailyMinutes,
      studyDays: input.studyDays,
      topics,
    })
    .returning({ id: studyPlans.id });
  const planId = created[0]?.id as string;
  await db()
    .insert(studyPlanItems)
    .values(assignDates(sessions, days).map((s) => ({ ...s, planId, userId: user.id })));
  revalidatePath("/plans", "layout");
  return { id: planId };
});

async function ownedItem(userId: string, itemId: string) {
  const rows = await db()
    .select({ item: studyPlanItems, planTitle: studyPlans.title, topics: studyPlans.topics })
    .from(studyPlanItems)
    .innerJoin(studyPlans, eq(studyPlans.id, studyPlanItems.planId))
    .where(and(eq(studyPlanItems.id, itemId), eq(studyPlanItems.userId, userId)))
    .limit(1);
  const row = rows[0];
  if (!row) throw new ActionError("That activity no longer exists.");
  return row;
}

/**
 * Creates what an activity needs (a flashcard deck, a quiz or a practice test) the
 * first time it is started, and remembers where it lives. Returns where to go.
 */
export const startPlanActivity = authed(z.object({ itemId: uuid }), async (user, { itemId }) => {
  const { item, planTitle, topics } = await ownedItem(user.id, itemId);
  if (item.link) return { link: item.link };
  const subject = `${item.topic === "Mixed" ? topics.map((t) => t.name).join(", ") : item.topic}${item.detail ? `. ${item.detail}` : ""}`.slice(0, 200);
  let link: string;

  if (item.kind === "flashcards") {
    const generated = await generateFlashcards({ material: { source: "topic", topic: subject }, count: 10 });
    if (!generated.ok) throw new ActionError(generated.error);
    const deck = await db()
      .insert(decks)
      .values({ userId: user.id, name: `${item.topic} · ${planTitle}`.slice(0, 100), description: "Made for your study plan" })
      .returning({ id: decks.id });
    const deckId = deck[0]?.id as string;
    await db()
      .insert(cards)
      .values(generated.data.cards.map((c, i) => ({ userId: user.id, deckId, front: c.front, back: c.back, position: i })));
    link = `/flashcards/${deckId}?plan=${item.id}`;
    revalidatePath("/flashcards", "layout");
  } else if (item.kind === "quiz") {
    const quiz = await createQuiz({
      material: { source: "topic", topic: subject },
      count: 6,
      difficulty: "Mixed",
      types: ["multiple_choice", "true_false", "identification"],
      subject: null,
    });
    if (!quiz.ok) throw new ActionError(quiz.error);
    link = `/quizzes/${quiz.data.id}?plan=${item.id}`;
  } else if (item.kind === "practice") {
    const test = await createPracticeTest({
      material: { source: "topic", topic: subject },
      count: 12,
      difficulty: "Mixed",
      types: ["multiple_choice", "true_false", "short_answer", "written"],
      timed: true,
      subject: null,
      planItemId: item.id,
    });
    if (!test.ok) throw new ActionError(test.error);
    return { link: `/practice/${test.data.id}?plan=${item.id}` };
  } else {
    throw new ActionError("This activity does not need anything prepared.");
  }

  await db().update(studyPlanItems).set({ link }).where(eq(studyPlanItems.id, item.id));
  revalidatePath("/plans", "layout");
  return { link };
});

/** Called when an activity is finished (a board drawn, a quiz submitted, a deck studied). */
export const completePlanItem = authed(z.object({ itemId: uuid, score: z.number().min(0).max(1).optional() }), async (user, input) => {
  await markPlanItemDone(user.id, input.itemId, input.score);
});

/** The checkbox on the plan: tick an activity off yourself, or untick it. */
export const setPlanItemDone = authed(z.object({ itemId: uuid, done: z.boolean() }), async (user, input) => {
  if (input.done) {
    await markPlanItemDone(user.id, input.itemId);
    return;
  }
  await db()
    .update(studyPlanItems)
    .set({ doneAt: null })
    .where(and(eq(studyPlanItems.id, input.itemId), eq(studyPlanItems.userId, user.id)));
  revalidatePath("/plans", "layout");
});

/**
 * Moves missed activities (before today, not done) onto the remaining study days,
 * keeping their order and placing them before what was already planned for each day.
 */
export const reschedulePlan = authed(z.object({ planId: uuid }), async (user, { planId }) => {
  const plans = await db()
    .select()
    .from(studyPlans)
    .where(and(eq(studyPlans.id, planId), eq(studyPlans.userId, user.id)))
    .limit(1);
  const plan = plans[0];
  if (!plan) throw new ActionError("That plan no longer exists.");
  const missed = await db()
    .select({ id: studyPlanItems.id })
    .from(studyPlanItems)
    .where(and(eq(studyPlanItems.planId, plan.id), lt(studyPlanItems.date, user.today), isNull(studyPlanItems.doneAt)))
    .orderBy(asc(studyPlanItems.date), asc(studyPlanItems.position));
  if (missed.length === 0) return { moved: 0 };
  const upcoming = await db()
    .select({ id: studyPlanItems.id, date: studyPlanItems.date })
    .from(studyPlanItems)
    .where(and(eq(studyPlanItems.planId, plan.id), gte(studyPlanItems.date, user.today)))
    .orderBy(asc(studyPlanItems.date), asc(studyPlanItems.position));
  const days = availableDays(user.today, plan.examDate && plan.examDate > user.today ? plan.examDate : null, plan.studyDays);
  /* Missed work goes first, spread over the first days, ahead of each day's own activities. */
  const spread = assignDates(missed, days.slice(0, Math.max(1, Math.min(days.length, Math.ceil(missed.length / 2)))));
  const firstPositions = new Map<string, number>();
  for (const m of spread) firstPositions.set(m.date, Math.max(firstPositions.get(m.date) ?? 0, m.position + 1));
  for (const m of spread) {
    await db().update(studyPlanItems).set({ date: m.date, position: m.position }).where(eq(studyPlanItems.id, m.id));
  }
  for (const [index, u] of upcoming.entries()) {
    const shift = firstPositions.get(u.date);
    if (shift) await db().update(studyPlanItems).set({ position: shift + index }).where(eq(studyPlanItems.id, u.id));
  }
  revalidatePath("/plans", "layout");
  return { moved: missed.length };
});

export const setPlanStatus = authed(z.object({ planId: uuid, status: z.enum(["active", "archived"]) }), async (user, input) => {
  await db()
    .update(studyPlans)
    .set({ status: input.status, updatedAt: new Date() })
    .where(and(eq(studyPlans.id, input.planId), eq(studyPlans.userId, user.id)));
  revalidatePath("/plans", "layout");
});

export const deletePlan = authed(z.object({ planId: uuid }), async (user, { planId }) => {
  await db().delete(studyPlans).where(and(eq(studyPlans.id, planId), eq(studyPlans.userId, user.id)));
  revalidatePath("/plans", "layout");
});
