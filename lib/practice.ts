import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { practiceAttempts, practiceQuestions, practiceTests } from "@/lib/db/schema";

export async function listPracticeTests(userId: string) {
  const tests = await db().select().from(practiceTests).where(eq(practiceTests.userId, userId)).orderBy(desc(practiceTests.createdAt)).limit(100);
  if (tests.length === 0) return [];
  const ids = tests.map((t) => t.id);
  const [questions, attempts] = await Promise.all([
    db().select({ testId: practiceQuestions.testId, points: practiceQuestions.points }).from(practiceQuestions).where(inArray(practiceQuestions.testId, ids)),
    db()
      .select({ testId: practiceAttempts.testId, score: practiceAttempts.score, total: practiceAttempts.total, createdAt: practiceAttempts.createdAt })
      .from(practiceAttempts)
      .where(inArray(practiceAttempts.testId, ids))
      .orderBy(desc(practiceAttempts.createdAt)),
  ]);
  return tests.map((t) => {
    const own = attempts.filter((a) => a.testId === t.id);
    const best = own.reduce<number | null>((b, a) => Math.max(b ?? 0, a.total ? a.score / a.total : 0), null);
    return {
      ...t,
      questions: questions.filter((q) => q.testId === t.id).length,
      attempts: own.length,
      last: own[0] ? { score: own[0].score, total: own[0].total } : null,
      best,
    };
  });
}

export async function getPracticeTest(userId: string, id: string) {
  const tests = await db()
    .select()
    .from(practiceTests)
    .where(and(eq(practiceTests.id, id), eq(practiceTests.userId, userId)))
    .limit(1);
  const test = tests[0];
  if (!test) return null;
  const [questions, attempts] = await Promise.all([
    db().select().from(practiceQuestions).where(eq(practiceQuestions.testId, test.id)).orderBy(asc(practiceQuestions.position)),
    db().select().from(practiceAttempts).where(eq(practiceAttempts.testId, test.id)).orderBy(desc(practiceAttempts.createdAt)).limit(20),
  ]);
  return { test, questions, attempts };
}
