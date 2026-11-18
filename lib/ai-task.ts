import type { ActionResult } from "@/lib/action";
import type { generateFlashcards } from "@/lib/actions/flashcards";
import type { createStudyPlan, startPlanActivity } from "@/lib/actions/plans";
import type { createPracticeTest, submitPractice } from "@/lib/actions/practice";
import type { createQuiz, explainMistake } from "@/lib/actions/quizzes";
import type { checkForUpdates } from "@/lib/actions/updates";

/** Client-side caller for the AI tasks served by /api/ai/[task] (see that route for why). */
type Tasks = {
  quiz: typeof createQuiz;
  flashcards: typeof generateFlashcards;
  explain: typeof explainMistake;
  updates: typeof checkForUpdates;
  practice: typeof createPracticeTest;
  gradePractice: typeof submitPractice;
  plan: typeof createStudyPlan;
  planActivity: typeof startPlanActivity;
};

export async function runAiTask<K extends keyof Tasks>(task: K, input: Parameters<Tasks[K]>[0]): Promise<Awaited<ReturnType<Tasks[K]>>> {
  type Result = Awaited<ReturnType<Tasks[K]>>;
  try {
    const response = await fetch(`/api/ai/${task}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await response.json().catch(() => null)) as ActionResult<unknown> | null;
    if (data && typeof data === "object" && "ok" in data) return data as Result;
    return { ok: false, error: "The AI request failed. Please try again." } as Result;
  } catch {
    return { ok: false, error: "Could not reach Northstar. Check your connection and try again." } as Result;
  }
}
