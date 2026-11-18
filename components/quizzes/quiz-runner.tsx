"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { completePlanItem } from "@/lib/actions/plans";
import { submitQuiz } from "@/lib/actions/quizzes";
import { runAiTask } from "@/lib/ai-task";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Mascot } from "@/components/ui/mascot";
import { Input } from "@/components/ui/field";
import { Badge, Panel, Progress, SectionTitle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type PublicQuestion = { id: string; type: string; prompt: string; options: string[] };

/** Taking a quiz. Receives questions without answers; grading happens on the server. */
export function QuizRunner({ quiz, questions, planItemId }: { quiz: { id: string; title: string }; questions: PublicQuestion[]; planItemId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [index, setIndex] = React.useState(0);
  const [responses, setResponses] = React.useState<Record<string, string>>({});
  const [pending, startTransition] = React.useTransition();
  const startedAt = React.useRef(Date.now());
  const question = questions[index];
  const answered = Object.values(responses).filter((r) => r.trim()).length;

  function submit() {
    startTransition(async () => {
      const result = await submitQuiz({
        quizId: quiz.id,
        responses: questions.map((q) => ({ questionId: q.id, response: responses[q.id] ?? "" })),
        seconds: (Date.now() - startedAt.current) / 1000,
      });
      if (!result.ok) return toast.error(result.error);
      /* Taken from a study plan: tick it off, and let the score set the topic's mastery. */
      if (planItemId) await completePlanItem({ itemId: planItemId, score: result.data.total ? result.data.score / result.data.total : 0 });
      if (result.data.total && result.data.score / result.data.total >= 0.8) fireConfetti();
      router.push(`/quizzes/${quiz.id}?attempt=${result.data.attemptId}`);
    });
  }

  if (!question) return null;
  const isLast = index === questions.length - 1;
  const value = responses[question.id] ?? "";
  const set = (v: string) => setResponses((r) => ({ ...r, [question.id]: v }));

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center gap-3">
        <Link href="/quizzes" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
          <ArrowLeft className="size-3.5" />
          Quizzes
        </Link>
        <div className="flex-1" />
        <span className="tabular text-xs text-muted">
          Question {index + 1} of {questions.length}
        </span>
      </div>
      <Progress value={((index + 1) / questions.length) * 100} className="mb-6" label="Quiz progress" />
      <p className="mb-1 text-xs font-medium text-faint">{quiz.title}</p>

      <div key={question.id} className="animate-rise">
        <h1 className="text-xl font-semibold leading-snug tracking-tight sm:text-[22px]">{question.prompt}</h1>
        <div className="mt-6">
          {question.type === "identification" ? (
            <Input
              autoFocus
              value={value}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (isLast) submit();
                  else setIndex(index + 1);
                }
              }}
              placeholder="Type your answer"
              aria-label="Your answer"
              maxLength={300}
              className="h-12 text-base"
            />
          ) : (
            <div role="radiogroup" aria-label="Answer choices" className="space-y-2">
              {question.options.map((option, i) => {
                const selected = value === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => set(option)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors duration-200",
                      selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                        selected ? "border-accent bg-accent text-white" : "border-line-strong text-muted",
                      )}
                    >
                      {question.type === "true_false" ? (option === "True" ? "T" : "F") : String.fromCharCode(65 + i)}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <ArrowLeft className="size-4" />
          Previous
        </Button>
        {isLast ? (
          <Button variant="primary" size="lg" loading={pending} onClick={submit}>
            Submit {answered < questions.length ? `(${questions.length - answered} unanswered)` : "quiz"}
          </Button>
        ) : (
          <Button variant="primary" size="lg" onClick={() => setIndex(index + 1)}>
            Next
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

type ResultQuestion = PublicQuestion & { answer: string; explanation: string | null; topic: string | null };

export function QuizResults({
  quiz,
  questions,
  attempt,
  history,
  aiReady,
}: {
  quiz: { id: string; title: string };
  questions: ResultQuestion[];
  attempt: { id: string; score: number; total: number; answers: { questionId: string; response: string; correct: boolean }[] };
  history: { id: string; pct: number; date: string }[];
  aiReady: boolean;
}) {
  const toast = useToast();
  const [explanations, setExplanations] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState<string | null>(null);
  const [, startTransition] = React.useTransition();
  const pct = attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
  const byId = new Map(attempt.answers.map((a) => [a.questionId, a]));

  const weak = new Map<string, number>();
  for (const q of questions) {
    if (byId.get(q.id)?.correct) continue;
    const topic = q.topic || "General";
    weak.set(topic, (weak.get(topic) ?? 0) + 1);
  }
  const weakTopics = [...weak.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/quizzes" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Quizzes
      </Link>
      <Panel className="mb-6 flex flex-wrap items-center gap-6 p-5">
        <Mascot mood={pct >= 80 ? "happy" : pct >= 50 ? "idle" : "thinking"} className="size-16 shrink-0" />
        <div>
          <p className="text-xs text-muted">{quiz.title}</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {attempt.score}
            <span className="text-xl text-muted"> / {attempt.total}</span>
          </p>
          <p className={cn("mt-1 text-sm font-medium", pct >= 80 ? "text-green" : pct >= 50 ? "text-amber" : "text-red")}>
            {pct}% · {pct >= 80 ? "Excellent work" : pct >= 50 ? "Good progress" : "Worth another review"}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          {weakTopics.length > 0 ? (
            <>
              <p className="mb-1.5 text-xs font-medium text-muted">Review these next</p>
              <div className="flex flex-wrap gap-1.5">
                {weakTopics.slice(0, 6).map(([topic, n]) => (
                  <Badge key={topic} tone="amber">
                    {topic} · {n} missed
                  </Badge>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">You answered everything correctly.</p>
          )}
        </div>
        <div className="flex gap-2">
          <a href={`/quizzes/${quiz.id}`} className={buttonClass("primary")}>
            Retake
          </a>
        </div>
      </Panel>

      {history.length > 1 ? (
        <p className="mb-6 text-xs text-muted">
          Previous attempts: {history.slice(0, 8).map((h) => `${h.pct}% (${h.date})`).join(" · ")}
        </p>
      ) : null}

      <SectionTitle>Answers</SectionTitle>
      <ol className="space-y-3">
        {questions.map((q, i) => {
          const a = byId.get(q.id);
          const correct = Boolean(a?.correct);
          return (
            <li key={q.id}>
              <Panel className={cn("p-4", !correct && "border-red/25")}>
                <div className="flex items-start gap-3">
                  <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", correct ? "bg-green-soft text-green" : "bg-red-soft text-red")}>
                    {correct ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-medium">
                      {i + 1}. {q.prompt}
                    </p>
                    <div className="mt-2 space-y-1 text-[13.5px]">
                      {!correct ? (
                        <p className="text-red">
                          Your answer: <span className="font-medium">{a?.response || "No answer"}</span>
                        </p>
                      ) : null}
                      <p className="text-green">
                        Correct answer: <span className="font-medium">{q.answer}</span>
                      </p>
                    </div>
                    {q.explanation ? <p className="mt-2 text-[13px] leading-relaxed text-muted">{q.explanation}</p> : null}
                    {!correct && aiReady ? (
                      explanations[q.id] ? (
                        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-accent-soft px-3.5 py-3 text-[13px] leading-relaxed">{explanations[q.id]}</p>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="-ml-2 mt-2"
                          loading={loading === q.id}
                          onClick={() => {
                            setLoading(q.id);
                            startTransition(async () => {
                              const result = await runAiTask("explain", { attemptId: attempt.id, questionId: q.id });
                              setLoading(null);
                              if (!result.ok) return toast.error(result.error);
                              setExplanations((e) => ({ ...e, [q.id]: result.data.text }));
                            });
                          }}
                        >
                          <Sparkles className="size-3.5" />
                          Explain my mistake
                        </Button>
                      )
                    ) : null}
                  </div>
                </div>
              </Panel>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-center text-xs text-faint">{plural(attempt.total, "question")} · Questions are AI-generated; check anything surprising in your notes.</p>
    </div>
  );
}
