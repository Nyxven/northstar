import { NextResponse } from "next/server";
import { generateFlashcards } from "@/lib/actions/flashcards";
import { createStudyPlan, startPlanActivity } from "@/lib/actions/plans";
import { createPracticeTest, submitPractice } from "@/lib/actions/practice";
import { createQuiz, explainMistake } from "@/lib/actions/quizzes";
import { checkForUpdates } from "@/lib/actions/updates";

/**
 * AI tasks run here, in a route handler, instead of as server actions.
 * Inside a server action on Vercel, Next.js's scheduling patches stalled the
 * long AI stream (timers stopped firing and chunks trickled in), so requests
 * hung until the platform limit. The same code in a route handler streams
 * normally. Each task is the same `authed()` function the action used, so
 * session checks, validation and results are unchanged.
 */
export const runtime = "nodejs";
export const maxDuration = 300;

const TASKS = {
  quiz: createQuiz,
  flashcards: generateFlashcards,
  explain: explainMistake,
  updates: checkForUpdates,
  practice: createPracticeTest,
  gradePractice: submitPractice,
  plan: createStudyPlan,
  planActivity: startPlanActivity,
} as const;

export async function POST(request: Request, { params }: { params: Promise<{ task: string }> }) {
  const { task } = await params;
  const run = TASKS[task as keyof typeof TASKS] as ((input: unknown) => Promise<unknown>) | undefined;
  if (!run) return NextResponse.json({ ok: false, error: "Unknown task." }, { status: 404 });
  const input = await request.json().catch(() => null);
  const result = await run(input ?? {});
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
