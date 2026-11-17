import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { QuizList } from "@/components/quizzes/quiz-list";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate, todayIn } from "@/lib/dates";
import { getQuizList } from "@/lib/quizzes";

export const metadata: Metadata = { title: "Quizzes" };

export default async function QuizzesPage() {
  const user = await requireOnboardedUser();
  const { quizzes, attempts } = await getQuizList(user);

  const best = new Map<string, number>();
  const count = new Map<string, number>();
  for (const a of attempts) {
    best.set(a.quizId, Math.max(best.get(a.quizId) ?? 0, a.score));
    count.set(a.quizId, (count.get(a.quizId) ?? 0) + 1);
  }

  return (
    <>
      <PageHeader
        title="Quizzes"
        description="Practice questions from your own material, with explanations and progress over time."
        actions={
          <Link href="/quizzes/new" className={buttonClass("primary")}>
            <Plus className="size-4" />
            New quiz
          </Link>
        }
      />
      <QuizList
        trend={attempts.slice(-20).map((a) => ({ pct: a.total ? Math.round((a.score / a.total) * 100) : 0, date: todayIn(user.timezone, a.completedAt) }))}
        quizzes={quizzes.map((q) => ({
          id: q.id,
          title: q.title,
          subject: q.subject,
          difficulty: q.difficulty,
          questions: q.questions,
          created: formatDate(todayIn(user.timezone, q.createdAt)),
          best: best.has(q.id) ? (best.get(q.id) as number) : null,
          attempts: count.get(q.id) ?? 0,
        }))}
      />
    </>
  );
}
