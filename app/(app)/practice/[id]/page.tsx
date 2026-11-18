import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeTestView } from "@/components/practice/test-view";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getPracticeTest } from "@/lib/practice";

export const metadata: Metadata = { title: "Practice test" };

export default async function PracticeTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const [{ id }, { plan }] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const user = await requireOnboardedUser();
  const data = await getPracticeTest(user.id, id);
  if (!data) notFound();
  const { test, questions, attempts } = data;
  /* The answer key only reaches the browser once the test has been taken at least once. */
  const keys = attempts.length ? questions.map((q) => ({ id: q.id, answer: q.answer, rubric: q.rubric, explanation: q.explanation })) : null;
  return (
    <PracticeTestView
      key={test.id}
      test={{ id: test.id, title: test.title, difficulty: test.difficulty, timeLimitMinutes: test.timeLimitMinutes, topic: test.topic }}
      questions={questions.map((q) => ({ id: q.id, type: q.type, prompt: q.prompt, options: q.options, points: q.points, topic: q.topic }))}
      keys={keys}
      attempts={attempts.map((a) => ({ id: a.id, score: a.score, total: a.total, seconds: a.seconds, createdAt: a.createdAt.toISOString(), answers: a.answers }))}
      planItemId={plan && /^[0-9a-f-]{36}$/i.test(plan) ? plan : undefined}
    />
  );
}
