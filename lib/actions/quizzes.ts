"use server";

import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { AiError, complete, generateJson } from "@/lib/ai";
import { db } from "@/lib/db";
import { quizAttempts, quizQuestions, quizzes } from "@/lib/db/schema";
import { assertAiAllowed, materialSchema, resolveMaterial, studentContext } from "@/lib/material";
import { recordStudySession } from "@/lib/study";

const uuid = z.string().uuid();
export type QuestionType = "multiple_choice" | "true_false" | "identification";
const QUESTION_TYPES = ["multiple_choice", "true_false", "identification"] as const;

const generatedSchema = z.object({
  title: z.string().trim().min(1).max(120),
  questions: z
    .array(
      z.object({
        type: z.enum(QUESTION_TYPES),
        prompt: z.string().trim().min(5).max(800),
        options: z.array(z.string().trim().min(1).max(300)).max(6).optional().default([]),
        answer: z.string().trim().min(1).max(300),
        explanation: z.string().trim().max(1200).optional().default(""),
        topic: z.string().trim().max(80).optional().default(""),
      }),
    )
    .min(1)
    .max(40),
});

const createSchema = z.object({
  material: materialSchema,
  count: z.number().int().min(3, "Ask for at least 3 questions.").max(25, "Ask for at most 25 questions."),
  difficulty: z.enum(["Easy", "Medium", "Hard", "Mixed"]),
  types: z.array(z.enum(QUESTION_TYPES)).min(1, "Choose at least one question type."),
  subject: z.string().trim().max(80).nullable().optional(),
});

function normalise(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Generates a quiz and stores it. Each question is checked before saving:
 * multiple choice must have its answer among the options, true/false must
 * answer "True" or "False". Questions that fail the check are dropped
 * rather than shown to the student with a wrong answer key.
 */
export const createQuiz = authed(createSchema, async (user, input) => {
  await assertAiAllowed(user, "generate", 25);
  const material = await resolveMaterial(user, input.material);

  const typeHelp: Record<QuestionType, string> = {
    multiple_choice: 'multiple_choice: exactly 4 distinct "options"; "answer" must be copied exactly from one of the options; wrong options must be plausible.',
    true_false: 'true_false: "options" must be ["True","False"]; "answer" is "True" or "False".',
    identification: 'identification: no options; "answer" is a short term, name or number (1 to 5 words) that a student would type.',
  };
  const system = [
    `You write practice quizzes for a ${studentContext(user)} reviewing for college entrance exams.`,
    `Difficulty: ${input.difficulty === "Mixed" ? "a mix of easy, medium and hard" : input.difficulty.toLowerCase()}.`,
    `Use only these question types: ${input.types.join(", ")}. Spread questions across them.`,
    ...input.types.map((t) => typeHelp[t]),
    'Every question has an "explanation" (one to three sentences) saying why the answer is correct, and a short "topic" label.',
    material.kind === "notes"
      ? "Base every question ONLY on the supplied material. Do not test facts that are not in it."
      : "Only ask about facts you are certain of. Skip anything uncertain.",
    'Return JSON: {"title":"...","questions":[{"type":"...","prompt":"...","options":[...],"answer":"...","explanation":"...","topic":"..."}]}',
  ].join("\n");
  const prompt =
    material.kind === "notes"
      ? `Write ${input.count} questions from this material.\n\n<material>\n${material.content}\n</material>`
      : `Write ${input.count} questions about: ${material.content}`;

  let generated: z.infer<typeof generatedSchema>;
  try {
    generated = await generateJson(generatedSchema, { system, prompt, maxTokens: 5000, timeoutMs: 58_000 });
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
  if (valid.length < Math.min(3, input.count)) {
    throw new ActionError("The AI did not produce enough usable questions. Please try again, or use different material.");
  }

  const created = await db()
    .insert(quizzes)
    .values({
      userId: user.id,
      title: generated.title.slice(0, 120) || material.label,
      subject: input.subject || null,
      topic: material.label.slice(0, 160),
      difficulty: input.difficulty,
      source: input.material.source,
    })
    .returning({ id: quizzes.id });
  const quizId = created[0]?.id as string;
  await db()
    .insert(quizQuestions)
    .values(
      valid.slice(0, input.count).map((q, i) => ({
        quizId,
        position: i,
        type: q.type,
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation || null,
        topic: q.topic || null,
      })),
    );
  revalidatePath("/quizzes");
  return { id: quizId };
});

const submitSchema = z.object({
  quizId: uuid,
  responses: z.array(z.object({ questionId: uuid, response: z.string().max(300) })).max(50),
  seconds: z.number().min(0).max(4 * 3600),
});

/** Grades on the server against the stored answer key; the client never decides what is correct. */
export const submitQuiz = authed(submitSchema, async (user, input) => {
  const quizRows = await db()
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, input.quizId), eq(quizzes.userId, user.id)))
    .limit(1);
  const quiz = quizRows[0];
  if (!quiz) throw new ActionError("That quiz no longer exists.");
  const questions = await db().select().from(quizQuestions).where(eq(quizQuestions.quizId, quiz.id)).orderBy(asc(quizQuestions.position));

  const byId = new Map(input.responses.map((r) => [r.questionId, r.response]));
  const answers = questions.map((q) => {
    const response = (byId.get(q.id) ?? "").trim();
    const correct = response.length > 0 && normalise(response) === normalise(q.answer);
    return { questionId: q.id, response, correct };
  });
  const score = answers.filter((a) => a.correct).length;

  const inserted = await db()
    .insert(quizAttempts)
    .values({ userId: user.id, quizId: quiz.id, score, total: questions.length, answers })
    .returning({ id: quizAttempts.id });

  const minutes = Math.round(Math.min(input.seconds, questions.length * 120) / 60);
  if (minutes >= 1) await recordStudySession(user, { kind: "quiz", minutes, note: quiz.title });
  revalidatePath("/", "layout");
  return { attemptId: inserted[0]?.id as string, score, total: questions.length };
});

export const deleteQuiz = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(quizzes).where(and(eq(quizzes.id, id), eq(quizzes.userId, user.id)));
  revalidatePath("/quizzes");
});

/** A fuller explanation of why the student's answer was wrong, on request. */
export const explainMistake = authed(z.object({ attemptId: uuid, questionId: uuid }), async (user, input) => {
  await assertAiAllowed(user, "explain", 40);
  const attemptRows = await db()
    .select()
    .from(quizAttempts)
    .where(and(eq(quizAttempts.id, input.attemptId), eq(quizAttempts.userId, user.id)))
    .limit(1);
  const attempt = attemptRows[0];
  if (!attempt) throw new ActionError("That attempt no longer exists.");
  const qRows = await db()
    .select()
    .from(quizQuestions)
    .where(and(eq(quizQuestions.id, input.questionId), eq(quizQuestions.quizId, attempt.quizId)))
    .limit(1);
  const question = qRows[0];
  if (!question) throw new ActionError("That question no longer exists.");
  const response = attempt.answers.find((a) => a.questionId === question.id)?.response || "(no answer)";

  try {
    const text = await complete({
      temperature: 0.3,
      maxTokens: 700,
      messages: [
        {
          role: "system",
          content: `You are a patient tutor for a ${studentContext(user)}. Explain clearly and briefly (under 150 words) why the correct answer is right and, kindly, why the student's answer is not. Use plain text. If the answer key itself looks wrong, say so honestly.`,
        },
        {
          role: "user",
          content: `Question: ${question.prompt}\n${question.options.length ? `Options: ${question.options.join(" | ")}\n` : ""}Correct answer: ${question.answer}\nStudent answered: ${response}`,
        },
      ],
    });
    return { text: text.trim().slice(0, 2000) };
  } catch (error) {
    if (error instanceof AiError) throw new ActionError(error.message);
    throw error;
  }
});
