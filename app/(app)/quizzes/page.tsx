import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, GraduationCap, Layers, Plus, Puzzle } from "lucide-react";
import { QuizList } from "@/components/quizzes/quiz-list";
import { buttonClass } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate, todayIn } from "@/lib/dates";
import { getDecks } from "@/lib/flashcards";
import { getQuizList } from "@/lib/quizzes";
import { plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Quizzes" };

export default async function QuizzesPage() {
  const user = await requireOnboardedUser();
  const [{ quizzes, attempts }, decks] = await Promise.all([getQuizList(user), getDecks(user)]);
  const testable = decks.filter((d) => d.total >= 2).slice(0, 6);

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
      {testable.length > 0 ? (
        <section aria-labelledby="set-tests" className="mb-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="set-tests" className="text-[15px] font-semibold tracking-tight">
              Test yourself on a flashcard set
            </h2>
            <Link href="/flashcards" className="text-xs font-medium text-accent-text hover:underline">
              All sets
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {testable.map((deck) => (
              <Panel key={deck.id} className="p-4">
                <Link href={`/flashcards/${deck.id}`} className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text">
                    <Layers className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">{deck.name}</span>
                    <span className="block text-xs text-muted">{plural(deck.total, "card")}</span>
                  </span>
                </Link>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Link href={`/flashcards/${deck.id}/test`} className={buttonClass("primary", "sm")}>
                    <ClipboardCheck className="size-3.5" />
                    Test
                  </Link>
                  <Link href={`/flashcards/${deck.id}/learn`} className={buttonClass("secondary", "sm")}>
                    <GraduationCap className="size-3.5" />
                    Learn
                  </Link>
                  <Link href={`/flashcards/${deck.id}/match`} className={buttonClass("secondary", "sm")}>
                    <Puzzle className="size-3.5" />
                    Match
                  </Link>
                </div>
              </Panel>
            ))}
          </div>
        </section>
      ) : null}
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
