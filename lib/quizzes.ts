import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { quizAttempts, quizQuestions, quizzes } from "@/lib/db/schema";

export async function getQuizList(user: CurrentUser) {
  const [quizRows, attempts] = await Promise.all([
    db()
      .select({
        id: quizzes.id,
        title: quizzes.title,
        subject: quizzes.subject,
        topic: quizzes.topic,
        difficulty: quizzes.difficulty,
        createdAt: quizzes.createdAt,
        questions: sql<number>`(select count(*)::int from ${quizQuestions} q where q.quiz_id = "quizzes"."id")`,
      })
      .from(quizzes)
      .where(eq(quizzes.userId, user.id))
      .orderBy(desc(quizzes.createdAt)),
    db()
      .select({ id: quizAttempts.id, quizId: quizAttempts.quizId, score: quizAttempts.score, total: quizAttempts.total, completedAt: quizAttempts.completedAt })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, user.id))
      .orderBy(asc(quizAttempts.completedAt)),
  ]);
  return { quizzes: quizRows, attempts };
}

export async function getQuiz(user: CurrentUser, quizId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(quizId)) return null;
  const rows = await db()
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, quizId), eq(quizzes.userId, user.id)))
    .limit(1);
  const quiz = rows[0];
  if (!quiz) return null;
  const [questions, attempts] = await Promise.all([
    db().select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId)).orderBy(asc(quizQuestions.position)),
    db()
      .select()
      .from(quizAttempts)
      .where(and(eq(quizAttempts.quizId, quizId), eq(quizAttempts.userId, user.id)))
      .orderBy(desc(quizAttempts.completedAt)),
  ]);
  return { quiz, questions, attempts };
}
