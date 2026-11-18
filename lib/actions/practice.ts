"use server";

import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { AiError, generateJson } from "@/lib/ai";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { practiceAttempts, practiceQuestions, practiceTests, studyPlanItems, studyPlans, type PracticeAnswer } from "@/lib/db/schema";
import { assertAiAllowed, materialSchema, resolveMaterial, studentContext } from "@/lib/material";
import { markPlanItemDone, updateMastery } from "@/lib/plans";
import { recordStudySession } from "@/lib/study";

const uuid = z.string().uuid();
export type PracticeType = "multiple_choice" | "true_false" | "short_answer" | "written";
const PRACTICE_TYPES = ["multiple_choice", "true_false", "short_answer", "written"] as const;

/** Points and the time a careful student needs, per question type. */
const POINTS: Record<PracticeType, number> = { multiple_choice: 1, true_false: 1, short_answer: 2, written: 5 };
const MINUTES: Record<PracticeType, number> = { multiple_choice: 1.5, true_false: 0.75, short_answer: 2, written: 6 };

const generatedSchema = z.object({
  title: z.string().trim().min(1).max(120),
  questions: z
    .array(
      z.object({
        type: z.enum(PRACTICE_TYPES),
        prompt: z.string().trim().min(5).max(1200),
        options: z.array(z.string().trim().min(1).max(300)).max(6).optional().default([]),
        answer: z.string().trim().min(1).max(2000),
        rubric: z.string().trim().max(1500).optional().default(""),
        explanation: z.string().trim().max(1500).optional().default(""),
        topic: z.string().trim().max(80).optional().default(""),
      }),
    )
    .min(1)
    .max(40),
});

const createSchema = z.object({
  material: materialSchema,
  count: z.number().int().min(5, "Ask for at least 5 questions.").max(30, "Ask for at most 30 questions."),
  difficulty: z.enum(["Easy", "Medium", "Hard", "Mixed"]),
  types: z.array(z.enum(PRACTICE_TYPES)).min(1, "Choose at least one question type."),
  timed: z.boolean(),
  subject: z.string().trim().max(80).nullable().optional(),
  planItemId: uuid.nullable().optional(),
});

function normalise(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

async function planContext(user: CurrentUser, planItemId: string | null | undefined) {
  if (!planItemId) return null;
  const rows = await db()
    .select({ itemId: studyPlanItems.id, planId: studyPlans.id, topics: studyPlans.topics, title: studyPlans.title })
    .from(studyPlanItems)
    .innerJoin(studyPlans, eq(studyPlans.id, studyPlanItems.planId))
    .where(and(eq(studyPlanItems.id, planItemId), eq(studyPlanItems.userId, user.id)))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Writes an exam-style practice test. Multiple choice must contain its answer and
 * true/false must answer True or False; questions that fail the check are dropped.
 * Written and short-answer questions carry a model answer and a marking rubric.
 */
export const createPracticeTest = authed(createSchema, async (user, input) => {
  await assertAiAllowed(user, "practice", 15);
  const plan = await planContext(user, input.planItemId);
  const material = await resolveMaterial(user, input.material);

  const typeHelp: Record<PracticeType, string> = {
    multiple_choice: 'multiple_choice (1 point): exactly 4 distinct "options"; "answer" copied exactly from one option; distractors must be plausible.',
    true_false: 'true_false (1 point): "options" ["True","False"]; "answer" is "True" or "False".',
    short_answer: 'short_answer (2 points): answered in a word, number or short phrase; "answer" is the expected answer; "rubric" lists acceptable variations.',
    written: 'written (5 points): needs 2 to 5 sentences of reasoning or explanation; "answer" is a model answer; "rubric" lists 3 to 5 key points, one per line, that a full-marks answer covers.',
  };
  const system = [
    `You write realistic practice exams (mock tests) for a ${studentContext(user)} preparing for school exams and college entrance tests.`,
    `Difficulty: ${input.difficulty === "Mixed" ? "a mix, starting easier and getting harder" : input.difficulty.toLowerCase()}.`,
    `Use only these question types: ${input.types.join(", ")}. Order them like a real exam: objective questions first, written last.`,
    ...input.types.map((t) => typeHelp[t]),
    'Every question has an "explanation" (one to three sentences) and a short "topic" label.',
    plan?.topics.length ? `Cover these topics and use exactly these names as "topic": ${plan.topics.map((t) => t.name).join("; ")}.` : "",
    material.kind === "notes"
      ? "Base every question ONLY on the supplied material."
      : "Only ask about facts you are certain of. Test understanding and application, not just recall.",
    'Return JSON: {"title":"...","questions":[{"type":"...","prompt":"...","options":[...],"answer":"...","rubric":"...","explanation":"...","topic":"..."}]}',
  ]
    .filter(Boolean)
    .join("\n");
  const prompt =
    material.kind === "notes"
      ? `Write a ${input.count}-question practice test from this material.\n\n<material>\n${material.content}\n</material>`
      : `Write a ${input.count}-question practice test about: ${material.content}`;

  let generated: z.infer<typeof generatedSchema>;
  try {
    generated = await generateJson(generatedSchema, { system, prompt, maxTokens: 7000, timeoutMs: 170_000 });
  } catch (error) {
    if (error instanceof AiError) throw new ActionError(error.message);
    throw error;
  }

  const valid = generated.questions.flatMap((q) => {
    if (!input.types.includes(q.type)) return [];
    if (q.type === "multiple_choice") {
      const options = [...new Set(q.options)];
      const match = options.find((o) => normalise(o) === normalise(q.answer));
      if (options.length < 3 || !match) return [];
      return [{ ...q, options, answer: match }];
    }
    if (q.type === "true_false") {
      const answer = normalise(q.answer) === "true" ? "True" : normalise(q.answer) === "false" ? "False" : null;
      return answer ? [{ ...q, options: ["True", "False"], answer }] : [];
    }
    return [{ ...q, options: [] }];
  });
  const chosen = valid.slice(0, input.count);
  if (chosen.length < Math.min(4, input.count)) {
    throw new ActionError("The AI did not produce enough usable questions. Please try again, or use different material.");
  }
  const minutes = chosen.reduce((sum, q) => sum + MINUTES[q.type], 0);

  const created = await db()
    .insert(practiceTests)
    .values({
      userId: user.id,
      planId: plan?.planId ?? null,
      title: generated.title.slice(0, 120) || material.label,
      subject: input.subject || null,
      topic: material.label.slice(0, 160),
      difficulty: input.difficulty,
      source: input.material.source,
      timeLimitMinutes: input.timed ? Math.max(5, Math.ceil(minutes / 5) * 5) : null,
    })
    .returning({ id: practiceTests.id });
  const testId = created[0]?.id as string;
  await db()
    .insert(practiceQuestions)
    .values(
      chosen.map((q, i) => ({
        testId,
        position: i,
        type: q.type,
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        rubric: q.rubric || null,
        points: POINTS[q.type],
        topic: q.topic || null,
        explanation: q.explanation || null,
      })),
    );
  if (plan) {
    await db()
      .update(studyPlanItems)
      .set({ link: `/practice/${testId}?plan=${plan.itemId}` })
      .where(eq(studyPlanItems.id, plan.itemId));
    revalidatePath("/plans", "layout");
  }
  revalidatePath("/practice");
  return { id: testId };
});

const gradeSchema = z.object({
  grades: z.array(z.object({ id: z.string(), points: z.number(), feedback: z.string().trim().max(800) })),
});

const submitSchema = z.object({
  testId: uuid,
  responses: z.array(z.object({ questionId: uuid, response: z.string().max(5000) })).max(60),
  seconds: z.number().min(0).max(6 * 3600),
  planItemId: uuid.nullable().optional(),
});

/**
 * Grades on the server. Objective questions are checked against the answer key;
 * written answers are marked by the AI against the rubric with partial credit.
 * Nothing is saved unless grading succeeds, so the student can simply resubmit.
 */
export const submitPractice = authed(submitSchema, async (user, input) => {
  const tests = await db()
    .select()
    .from(practiceTests)
    .where(and(eq(practiceTests.id, input.testId), eq(practiceTests.userId, user.id)))
    .limit(1);
  const test = tests[0];
  if (!test) throw new ActionError("That practice test no longer exists.");
  const questions = await db().select().from(practiceQuestions).where(eq(practiceQuestions.testId, test.id)).orderBy(asc(practiceQuestions.position));
  const byId = new Map(input.responses.map((r) => [r.questionId, r.response.trim()]));

  const answers: PracticeAnswer[] = [];
  const toMark: typeof questions = [];
  for (const q of questions) {
    const response = byId.get(q.id) ?? "";
    if (!response) {
      answers.push({ questionId: q.id, response, points: 0, maxPoints: q.points, feedback: "No answer given." });
    } else if (q.type === "multiple_choice" || q.type === "true_false") {
      const right = normalise(response) === normalise(q.answer);
      answers.push({ questionId: q.id, response, points: right ? q.points : 0, maxPoints: q.points, feedback: "" });
    } else if (q.type === "short_answer" && normalise(response) === normalise(q.answer)) {
      answers.push({ questionId: q.id, response, points: q.points, maxPoints: q.points, feedback: "Exactly right." });
    } else {
      toMark.push(q);
      answers.push({ questionId: q.id, response, points: 0, maxPoints: q.points, feedback: "" });
    }
  }

  if (toMark.length > 0) {
    await assertAiAllowed(user, "grade", 30);
    const items = toMark.map((q) => ({
      id: q.id,
      question: q.prompt,
      max_points: q.points,
      model_answer: q.answer,
      rubric: q.rubric ?? "",
      student_answer: (byId.get(q.id) ?? "").slice(0, 3000),
    }));
    let graded: z.infer<typeof gradeSchema>;
    try {
      graded = await generateJson(gradeSchema, {
        system: [
          `You are a fair, encouraging teacher. You grade a ${studentContext(user)}'s practice test answers.`,
          "For each item, award points from 0 to max_points (halves allowed) by comparing the student's answer with the model answer and rubric.",
          "Give credit for correct ideas in the student's own words; spelling mistakes do not lose points. Do not reward answers that are vague or wrong.",
          'Write "feedback" to the student in 1 or 2 sentences: what was right, and the most important thing missing or wrong.',
          'Return JSON: {"grades":[{"id":"...","points":0,"feedback":"..."}]} with one entry per item, using the same ids.',
        ].join("\n"),
        prompt: JSON.stringify(items),
        temperature: 0.1,
        maxTokens: 2500,
        timeoutMs: 120_000,
      });
    } catch (error) {
      if (error instanceof AiError) throw new ActionError(`Your written answers could not be graded right now (${error.message}) Your answers are kept: try submitting again.`);
      throw error;
    }
    const marks = new Map(graded.grades.map((g) => [g.id, g]));
    for (const answer of answers) {
      const mark = marks.get(answer.questionId);
      if (!mark || !toMark.some((q) => q.id === answer.questionId)) continue;
      answer.points = Math.max(0, Math.min(answer.maxPoints, Math.round(mark.points * 2) / 2));
      answer.feedback = mark.feedback;
    }
    if (toMark.some((q) => !marks.has(q.id))) {
      throw new ActionError("Some written answers were not graded. Your answers are kept: try submitting again.");
    }
  }

  const score = answers.reduce((sum, a) => sum + a.points, 0);
  const total = answers.reduce((sum, a) => sum + a.maxPoints, 0);
  const inserted = await db()
    .insert(practiceAttempts)
    .values({ userId: user.id, testId: test.id, score, total, seconds: Math.round(input.seconds), answers })
    .returning({ id: practiceAttempts.id });

  const minutes = Math.round(Math.min(input.seconds, questions.length * 360) / 60);
  if (minutes >= 1) await recordStudySession(user, { kind: "quiz", minutes, note: test.title });

  /* Results feed the study plan: each topic's mastery follows its score. */
  if (test.planId) {
    const perTopic = new Map<string, { got: number; max: number }>();
    for (const q of questions) {
      const a = answers.find((x) => x.questionId === q.id);
      if (!q.topic || !a) continue;
      const key = q.topic.toLowerCase();
      const t = perTopic.get(key) ?? { got: 0, max: 0 };
      perTopic.set(key, { got: t.got + a.points, max: t.max + a.maxPoints });
    }
    await updateMastery(user.id, test.planId, Object.fromEntries([...perTopic].map(([k, v]) => [k, v.max ? v.got / v.max : 0])));
  }
  if (input.planItemId) await markPlanItemDone(user.id, input.planItemId);

  revalidatePath("/", "layout");
  return { attemptId: inserted[0]?.id as string, score, total };
});

export const deletePracticeTest = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(practiceTests).where(and(eq(practiceTests.id, id), eq(practiceTests.userId, user.id)));
  revalidatePath("/practice");
});
