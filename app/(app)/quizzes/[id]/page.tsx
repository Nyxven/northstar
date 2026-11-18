import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizResults, QuizRunner } from "@/components/quizzes/quiz-runner";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate, todayIn } from "@/lib/dates";
import { getQuiz } from "@/lib/quizzes";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ attempt?: string; plan?: string }> }) {
  const [{ id }, { attempt: attemptId, plan }] = await Promise.all([params, searchParams]);
  const user = await requireOnboardedUser();
  const data = await getQuiz(user, id);
  if (!data) notFound();

  const attempt = attemptId ? data.attempts.find((a) => a.id === attemptId) : undefined;
  if (attempt) {
    return (
      <QuizResults
        quiz={{ id: data.quiz.id, title: data.quiz.title }}
        aiReady={aiReady()}
        attempt={{ id: attempt.id, score: attempt.score, total: attempt.total, answers: attempt.answers }}
        history={data.attempts.map((a) => ({
          id: a.id,
          pct: a.total ? Math.round((a.score / a.total) * 100) : 0,
          date: formatDate(todayIn(user.timezone, a.completedAt), "short"),
        }))}
        questions={data.questions.map((q) => ({
          id: q.id,
          type: q.type,
          prompt: q.prompt,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation,
          topic: q.topic,
        }))}
      />
    );
  }

  /* The answer key stays on the server while the quiz is being taken. */
  return (
    <QuizRunner
      quiz={{ id: data.quiz.id, title: data.quiz.title }}
      questions={data.questions.map((q) => ({ id: q.id, type: q.type, prompt: q.prompt, options: q.options }))}
      planItemId={plan && /^[0-9a-f-]{36}$/i.test(plan) ? plan : undefined}
    />
  );
}
