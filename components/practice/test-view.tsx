"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Flag, ListChecks, Play, RotateCcw, Timer } from "lucide-react";
import { runAiTask } from "@/lib/ai-task";
import type { PracticeAnswer } from "@/lib/db/schema";
import { cn, plural } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/field";
import { Mascot } from "@/components/ui/mascot";
import { Badge, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { PracticeResults } from "./results";

export type PracticeQuestion = { id: string; type: string; prompt: string; options: string[]; points: number; topic: string | null };
export type PracticeKey = { id: string; answer: string; rubric: string | null; explanation: string | null };
export type PracticeAttemptRow = { id: string; score: number; total: number; seconds: number; createdAt: string; answers: PracticeAnswer[] };

type Draft = { responses: Record<string, string>; flagged: string[]; startedAt: number; index: number };

const TYPE_LABEL: Record<string, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  short_answer: "Short answer",
  written: "Written",
};

function draftKey(testId: string) {
  return `northstar.practice.${testId}`;
}

function readDraft(testId: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(draftKey(testId));
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}

export function PracticeTestView({
  test,
  questions,
  keys,
  attempts,
  planItemId,
}: {
  test: { id: string; title: string; difficulty: string; timeLimitMinutes: number | null; topic: string | null };
  questions: PracticeQuestion[];
  keys: PracticeKey[] | null;
  attempts: PracticeAttemptRow[];
  planItemId?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"intro" | "taking" | "results">("intro");
  const [reviewId, setReviewId] = React.useState<string | null>(null);
  const [hasDraft, setHasDraft] = React.useState(false);

  React.useEffect(() => {
    setHasDraft(Boolean(readDraft(test.id)));
  }, [test.id]);

  const totalPoints = questions.reduce((s, q) => s + q.points, 0);
  const reviewing = attempts.find((a) => a.id === reviewId) ?? null;

  if (mode === "taking") {
    return (
      <Runner
        test={test}
        questions={questions}
        planItemId={planItemId}
        onExit={() => {
          setHasDraft(Boolean(readDraft(test.id)));
          setMode("intro");
        }}
        onSubmitted={(attemptId) => {
          setReviewId(attemptId);
          setMode("results");
          router.refresh();
        }}
      />
    );
  }

  if (mode === "results") {
    if (!reviewing || !keys) {
      return (
        <div className="grid place-items-center py-20 text-center">
          <Mascot mood="thinking" className="size-20" />
          <p className="mt-3 text-sm text-muted">Loading your results…</p>
        </div>
      );
    }
    return (
      <PracticeResults
        test={test}
        questions={questions}
        keys={keys}
        attempt={reviewing}
        onRetake={() => setMode("taking")}
        onBack={() => setMode("intro")}
      />
    );
  }

  const counts = Object.entries(
    questions.reduce<Record<string, number>>((acc, q) => ({ ...acc, [q.type]: (acc[q.type] ?? 0) + 1 }), {}),
  );
  const best = attempts.reduce<number | null>((b, a) => Math.max(b ?? 0, a.total ? a.score / a.total : 0), null);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/practice" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Practice tests
      </Link>
      <Panel className="overflow-hidden">
        <div className="relative border-b border-line p-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <Mascot mood="happy" className="size-16 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-[22px] font-semibold leading-tight tracking-tight">{test.title}</h1>
              <p className="mt-1 text-sm text-muted">
                {plural(questions.length, "question")} · {plural(totalPoints, "point")} · {test.difficulty}
              </p>
            </div>
          </div>
        </div>
        <div className="grid gap-px bg-line sm:grid-cols-3">
          <Stat icon={<Timer />} label="Time limit" value={test.timeLimitMinutes ? `${test.timeLimitMinutes} min` : "Untimed"} />
          <Stat icon={<ListChecks />} label="Attempts" value={String(attempts.length)} />
          <Stat icon={<RotateCcw />} label="Best score" value={best === null ? "–" : `${Math.round(best * 100)}%`} />
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            {counts.map(([type, n]) => (
              <Badge key={type}>
                {n} × {TYPE_LABEL[type] ?? type}
              </Badge>
            ))}
          </div>
          <ul className="space-y-1.5 text-[13px] text-muted">
            <li>Answer in any order and flag questions to come back to. Your answers are saved on this device as you go.</li>
            {test.timeLimitMinutes ? <li>The test submits itself when the time runs out.</li> : null}
            <li>Written answers are graded by AI with partial credit and feedback.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="primary" size="lg" onClick={() => setMode("taking")}>
              <Play className="size-4" fill="currentColor" />
              {hasDraft ? "Resume test" : attempts.length ? "Retake test" : "Start test"}
            </Button>
            {attempts[0] && keys ? (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  setReviewId(attempts[0]?.id ?? null);
                  setMode("results");
                }}
              >
                Review last attempt
              </Button>
            ) : null}
          </div>
        </div>
      </Panel>

      {attempts.length > 0 ? (
        <>
          <h2 className="mb-2 mt-7 text-[13px] font-semibold">Past attempts</h2>
          <Panel className="overflow-hidden">
            <ul className="divide-y divide-line">
              {attempts.map((a) => {
                const pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewId(a.id);
                        setMode("results");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-hover/50"
                    >
                      <span className={cn("tabular w-12 text-sm font-semibold", pct >= 80 ? "text-green" : pct >= 50 ? "text-amber" : "text-red")}>{pct}%</span>
                      <span className="flex-1 text-[13px] text-muted">
                        {a.score} of {a.total} points · {clock(a.seconds)} · {new Date(a.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                      <span className="text-xs font-medium text-accent-text">Review</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </>
      ) : null}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 bg-surface px-6 py-4">
      <span className="text-muted [&_svg]:size-4">{icon}</span>
      <div>
        <p className="text-[11px] uppercase tracking-wide text-faint">{label}</p>
        <p className="tabular text-[15px] font-semibold">{value}</p>
      </div>
    </div>
  );
}

function Runner({
  test,
  questions,
  planItemId,
  onExit,
  onSubmitted,
}: {
  test: { id: string; title: string; timeLimitMinutes: number | null };
  questions: PracticeQuestion[];
  planItemId?: string;
  onExit: () => void;
  onSubmitted: (attemptId: string) => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = React.useState<Draft>(() => ({ responses: {}, flagged: [], startedAt: Date.now(), index: 0 }));
  const [now, setNow] = React.useState(() => Date.now());
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const submittedRef = React.useRef(false);

  /* Resume a draft from this device. */
  React.useEffect(() => {
    const saved = readDraft(test.id);
    if (saved) setDraft({ ...saved, index: Math.min(saved.index, questions.length - 1) });
  }, [test.id, questions.length]);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(draftKey(test.id), JSON.stringify(draft));
    } catch {
      /* The draft just is not kept. */
    }
  }, [draft, test.id]);

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const elapsed = (now - draft.startedAt) / 1000;
  const limit = test.timeLimitMinutes ? test.timeLimitMinutes * 60 : null;
  const remaining = limit === null ? null : limit - elapsed;
  const question = questions[draft.index] ?? questions[0];
  const answered = questions.filter((q) => (draft.responses[q.id] ?? "").trim()).length;

  const submit = React.useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);
    const result = await runAiTask("gradePractice", {
      testId: test.id,
      responses: questions.map((q) => ({ questionId: q.id, response: draft.responses[q.id] ?? "" })),
      seconds: Math.min(elapsed, 6 * 3600),
      planItemId: planItemId ?? null,
    });
    setSubmitting(false);
    if (!result.ok) {
      submittedRef.current = false;
      setError(result.error);
      return;
    }
    try {
      window.localStorage.removeItem(draftKey(test.id));
    } catch {
      /* Nothing to clean up. */
    }
    setConfirmOpen(false);
    const pct = result.data.total ? result.data.score / result.data.total : 0;
    if (pct >= 0.8) fireConfetti();
    onSubmitted(result.data.attemptId);
  }, [draft.responses, elapsed, onSubmitted, planItemId, questions, test.id]);

  /* Time's up: hand it in. */
  React.useEffect(() => {
    if (remaining !== null && remaining <= 0 && !submittedRef.current) {
      toast.success("Time is up. Submitting your test.");
      setConfirmOpen(true);
      void submit();
    }
  }, [remaining, submit, toast]);

  function setResponse(id: string, value: string) {
    setDraft((d) => ({ ...d, responses: { ...d.responses, [id]: value } }));
  }
  function go(index: number) {
    setDraft((d) => ({ ...d, index: Math.max(0, Math.min(questions.length - 1, index)) }));
  }
  const flagged = new Set(draft.flagged);

  /* Keys: arrows move, A to D or 1 to 4 choose an option, F flags. Ignored while typing. */
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [role='dialog'], [role='menu']")) return;
      if (e.key === "ArrowRight") go(draft.index + 1);
      else if (e.key === "ArrowLeft") go(draft.index - 1);
      else if (e.key.toLowerCase() === "f" && question) {
        setDraft((d) => ({ ...d, flagged: d.flagged.includes(question.id) ? d.flagged.filter((x) => x !== question.id) : [...d.flagged, question.id] }));
      } else if (question && question.options.length) {
        const n = "abcdef".indexOf(e.key.toLowerCase());
        const m = Number(e.key) - 1;
        const pick = n >= 0 ? n : m >= 0 && m < 6 ? m : -1;
        const option = question.options[pick];
        if (option) setResponse(question.id, option);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!question) return null;
  const value = draft.responses[question.id] ?? "";
  const unanswered = questions.length - answered;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="sticky top-0 z-20 -mx-4 mb-5 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg" title="Leave and keep your answers">
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">Save and exit</span>
          </button>
          <p className="min-w-0 flex-1 truncate text-[13px] font-medium">{test.title}</p>
          <span
            className={cn(
              "tabular inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold",
              remaining !== null && remaining < 60 ? "border-red/40 bg-red-soft text-red" : remaining !== null && remaining < 300 ? "border-amber/40 bg-amber-soft text-amber" : "border-line text-muted",
            )}
            aria-label={remaining !== null ? `${clock(remaining)} left` : `${clock(elapsed)} elapsed`}
          >
            <Clock className="size-3.5" />
            {remaining !== null ? clock(remaining) : clock(elapsed)}
          </span>
          <Button variant="primary" size="sm" onClick={() => setConfirmOpen(true)}>
            Submit
          </Button>
        </div>
        <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-hover">
          <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <Panel className="p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-semibold text-muted">
              Question {draft.index + 1} <span className="font-normal text-faint">of {questions.length}</span>
            </p>
            <Badge>{TYPE_LABEL[question.type] ?? question.type}</Badge>
            <Badge tone="blue">{plural(question.points, "point")}</Badge>
            <div className="flex-1" />
            <button
              type="button"
              aria-pressed={flagged.has(question.id)}
              onClick={() =>
                setDraft((d) => ({ ...d, flagged: flagged.has(question.id) ? d.flagged.filter((x) => x !== question.id) : [...d.flagged, question.id] }))
              }
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium transition-colors",
                flagged.has(question.id) ? "bg-amber-soft text-amber" : "text-muted hover:bg-hover hover:text-fg",
              )}
            >
              <Flag className="size-3.5" fill={flagged.has(question.id) ? "currentColor" : "none"} />
              {flagged.has(question.id) ? "Flagged" : "Flag"}
            </button>
          </div>
          <p className="whitespace-pre-wrap text-[17px] font-medium leading-relaxed">{question.prompt}</p>

          <div className="mt-6">
            {question.options.length > 0 ? (
              <div role="radiogroup" aria-label="Answer choices" className="grid gap-2">
                {question.options.map((option, i) => {
                  const selected = value === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setResponse(question.id, selected ? "" : option)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors duration-150",
                        selected ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong hover:bg-hover/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-lg border text-[12px] font-semibold",
                          selected ? "border-accent bg-accent text-white" : "border-line text-muted",
                        )}
                      >
                        {"ABCDEF"[i]}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            ) : question.type === "written" ? (
              <div>
                <Textarea
                  value={value}
                  onChange={(e) => setResponse(question.id, e.target.value)}
                  rows={7}
                  maxLength={5000}
                  placeholder="Write your answer in full sentences. Explain your reasoning."
                  aria-label="Your answer"
                />
                <p className="mt-1.5 text-right text-xs text-faint">{plural(value.trim() ? value.trim().split(/\s+/).length : 0, "word")}</p>
              </div>
            ) : (
              <Input value={value} onChange={(e) => setResponse(question.id, e.target.value)} maxLength={300} placeholder="Your answer" aria-label="Your answer" />
            )}
          </div>

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-4">
            <Button variant="ghost" onClick={() => go(draft.index - 1)} disabled={draft.index === 0}>
              <ArrowLeft className="size-4" />
              Previous
            </Button>
            {draft.index < questions.length - 1 ? (
              <Button variant="secondary" onClick={() => go(draft.index + 1)}>
                Next
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button variant="primary" onClick={() => setConfirmOpen(true)}>
                Review and submit
              </Button>
            )}
          </div>
        </Panel>

        <Panel className="h-fit p-4 lg:sticky lg:top-24">
          <p className="mb-3 text-[12px] font-semibold text-muted">
            {answered} of {questions.length} answered
          </p>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
            {questions.map((q, i) => {
              const done = Boolean((draft.responses[q.id] ?? "").trim());
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Question ${i + 1}${done ? ", answered" : ""}${flagged.has(q.id) ? ", flagged" : ""}`}
                  aria-current={i === draft.index || undefined}
                  className={cn(
                    "tabular relative grid aspect-square place-items-center rounded-lg text-[12px] font-semibold transition-colors",
                    done ? "bg-accent text-white" : "bg-hover text-muted hover:text-fg",
                    i === draft.index && "ring-2 ring-accent ring-offset-2 ring-offset-surface",
                  )}
                >
                  {i + 1}
                  {flagged.has(q.id) ? <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-amber" /> : null}
                </button>
              );
            })}
          </div>
          <p className="mt-3 hidden text-[11px] leading-relaxed text-faint lg:block">← → move · A–D choose · F flag</p>
        </Panel>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => !submitting && setConfirmOpen(open)}
        title={submitting ? "Grading your test" : "Submit your test?"}
        size="sm"
        footer={
          submitting ? null : (
            <>
              <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
                Keep working
              </Button>
              <Button variant="primary" onClick={() => void submit()}>
                Submit for grading
              </Button>
            </>
          )
        }
      >
        {submitting ? (
          <div className="flex flex-col items-center py-4 text-center">
            <Mascot mood="thinking" className="size-16" />
            <p className="mt-3 text-[13px] text-muted">Lumi is checking your answers. Written answers can take up to a minute.</p>
          </div>
        ) : (
          <div className="space-y-2 text-[13px] text-muted">
            <p>
              You answered {answered} of {questions.length} questions.
              {unanswered > 0 ? ` ${plural(unanswered, "question")} ${unanswered === 1 ? "is" : "are"} blank and will score zero.` : ""}
            </p>
            {flagged.size > 0 ? <p>{plural(flagged.size, "question")} still flagged for review.</p> : null}
            {error ? (
              <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-red">
                {error}
              </p>
            ) : null}
          </div>
        )}
      </Dialog>
    </div>
  );
}

