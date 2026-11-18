import "server-only";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { addDays, weekday, type Ymd } from "@/lib/dates";
import { db } from "@/lib/db";
import { studyPlanItems, studyPlans, type Mastery, type PlanTopic } from "@/lib/db/schema";

export type PlanKind = "learn" | "flashcards" | "quiz" | "review" | "practice";
export const PLAN_KINDS: PlanKind[] = ["learn", "flashcards", "quiz", "review", "practice"];

export function masteryFromScore(score: number): Mastery {
  return score >= 0.8 ? 3 : score >= 0.5 ? 2 : 1;
}

/**
 * Marks one plan activity done (only the owner's) and nudges the topic's mastery:
 * a score (0 to 1) sets it directly, otherwise finishing an activity lifts a new
 * topic to "shaky" at least. Safe to call more than once.
 */
export async function markPlanItemDone(userId: string, itemId: string, score?: number) {
  const rows = await db()
    .update(studyPlanItems)
    .set({ doneAt: new Date() })
    .where(and(eq(studyPlanItems.id, itemId), eq(studyPlanItems.userId, userId), isNull(studyPlanItems.doneAt)))
    .returning({ planId: studyPlanItems.planId, topic: studyPlanItems.topic });
  const item = rows[0];
  if (item) {
    const scores = score === undefined ? {} : { [item.topic.toLowerCase()]: score };
    await updateMastery(userId, item.planId, scores, [item.topic]);
  }
  revalidatePath("/plans", "layout");
  return Boolean(item);
}

/** Applies per-topic scores (0 to 1) to a plan; topics in `touched` without a score become at least "shaky". */
export async function updateMastery(userId: string, planId: string, scores: Record<string, number>, touched: string[] = []) {
  const plans = await db()
    .select({ topics: studyPlans.topics })
    .from(studyPlans)
    .where(and(eq(studyPlans.id, planId), eq(studyPlans.userId, userId)))
    .limit(1);
  const plan = plans[0];
  if (!plan) return;
  const touchedSet = new Set(touched.map((t) => t.toLowerCase()));
  const topics: PlanTopic[] = plan.topics.map((t) => {
    const key = t.name.toLowerCase();
    if (key in scores) return { ...t, mastery: masteryFromScore(scores[key] as number) };
    if (touchedSet.has(key) && t.mastery === 0) return { ...t, mastery: 1 };
    return t;
  });
  await db().update(studyPlans).set({ topics, updatedAt: new Date() }).where(eq(studyPlans.id, planId));
}

export async function getPlans(userId: string) {
  const plans = await db().select().from(studyPlans).where(eq(studyPlans.userId, userId)).orderBy(desc(studyPlans.updatedAt));
  if (plans.length === 0) return [];
  const items = await db()
    .select({ planId: studyPlanItems.planId, date: studyPlanItems.date, doneAt: studyPlanItems.doneAt, title: studyPlanItems.title, kind: studyPlanItems.kind })
    .from(studyPlanItems)
    .where(inArray(studyPlanItems.planId, plans.map((p) => p.id)))
    .orderBy(asc(studyPlanItems.date), asc(studyPlanItems.position));
  return plans.map((plan) => {
    const own = items.filter((i) => i.planId === plan.id);
    return {
      ...plan,
      total: own.length,
      done: own.filter((i) => i.doneAt).length,
      next: own.find((i) => !i.doneAt) ?? null,
    };
  });
}

export async function getPlan(userId: string, planId: string) {
  const plans = await db()
    .select()
    .from(studyPlans)
    .where(and(eq(studyPlans.id, planId), eq(studyPlans.userId, userId)))
    .limit(1);
  const plan = plans[0];
  if (!plan) return null;
  const items = await db()
    .select()
    .from(studyPlanItems)
    .where(eq(studyPlanItems.planId, plan.id))
    .orderBy(asc(studyPlanItems.date), asc(studyPlanItems.position));
  return { plan, items };
}

/** Today's activities across active plans, for the dashboard. */
export async function getTodayPlanItems(userId: string, today: string) {
  return db()
    .select({
      id: studyPlanItems.id,
      planId: studyPlanItems.planId,
      title: studyPlanItems.title,
      kind: studyPlanItems.kind,
      minutes: studyPlanItems.minutes,
      doneAt: studyPlanItems.doneAt,
      planTitle: studyPlans.title,
    })
    .from(studyPlanItems)
    .innerJoin(studyPlans, eq(studyPlans.id, studyPlanItems.planId))
    .where(and(eq(studyPlanItems.userId, userId), eq(studyPlanItems.date, today), eq(studyPlans.status, "active")))
    .orderBy(asc(studyPlanItems.position))
    .limit(6);
}

/**
 * The study days available for a plan: from today up to the day before the exam
 * (or two weeks without one), on the student's study weekdays, at most 42 days.
 */
export function availableDays(today: Ymd, examDate: Ymd | null, studyDays: number[]) {
  const end = examDate ? addDays(examDate, -1) : addDays(today, 13);
  const days: Ymd[] = [];
  for (let d = today; d <= end && days.length < 42; d = addDays(d, 1)) {
    if (studyDays.length === 0 || studyDays.includes(weekday(d))) days.push(d);
  }
  return days.length ? days : [today];
}

/** Spreads sessions over the days in order, keeping their sequence. */
export function assignDates<T>(sessions: T[], days: string[]): (T & { date: string; position: number })[] {
  const perDay = new Map<string, number>();
  return sessions.map((session, i) => {
    const date = days[Math.min(days.length - 1, Math.floor((i * days.length) / sessions.length))] as string;
    const position = perDay.get(date) ?? 0;
    perDay.set(date, position + 1);
    return { ...session, date, position };
  });
}
