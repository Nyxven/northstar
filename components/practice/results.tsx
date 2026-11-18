"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleDashed, PenLine, RotateCcw, Route, X } from "lucide-react";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { Mascot } from "@/components/ui/mascot";
import { Panel, Segmented } from "@/components/ui/primitives";
import type { PracticeAttemptRow, PracticeKey, PracticeQuestion } from "./test-view";

function band(pct: number) {
  if (pct >= 90) return { label: "Excellent!", note: "You're exam ready on this material." };
  if (pct >= 75) return { label: "Great work", note: "A little polish on the topics below and you're there." };
  if (pct >= 60) return { label: "Good progress", note: "You know the basics. Focus on the weaker topics next." };
  if (pct >= 40) return { label: "Keep going", note: "Review the explanations below, then try again." };
  return { label: "Let's review together", note: "Start with the whiteboard explanations, then retake the test." };
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function whiteboardAsk(text: string) {
  return `/whiteboard?ask=${encodeURIComponent(text.slice(0, 1500))}`;
}

export function PracticeResults({
  test,
  questions,
  keys,
  attempt,
  onRetake,
  onBack,
}: {
  test: { id: string; title: string };
  questions: PracticeQuestion[];
  keys: PracticeKey[];
  attempt: PracticeAttemptRow;
  onRetake: () => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = React.useState<"all" | "missed">("all");
  const pct = attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
  const { label, note } = band(pct);
  const keyById = new Map(keys.map((k) => [k.id, k]));
  const answerById = new Map(attempt.answers.map((a) => [a.questionId, a]));

  /* Points per topic, weakest first. */
  const topics = [...questions.reduce((map, q) => {
    const a = answerById.get(q.id);
    const name = q.topic || "General";
    const t = map.get(name) ?? { got: 0, max: 0 };
    map.set(name, { got: t.got + (a?.points ?? 0), max: t.max + q.points });
    return map;
  }, new Map<string, { got: number; max: number }>())]
    .map(([name, t]) => ({ name, ...t, pct: t.max ? Math.round((t.got / t.max) * 100) : 0 }))
    .sort((a, b) => a.pct - b.pct);
  const weak = topics.filter((t) => t.pct < 70);

  const shown = questions.filter((q) => {
    if (filter === "all") return true;
    const a = answerById.get(q.id);
    return !a || a.points < a.maxPoints;
  });

  return (
    <div className="mx-auto max-w-3xl">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        {test.title}
      </button>

      <Panel className="relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <ScoreRing pct={pct} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Mascot mood={pct >= 75 ? "happy" : pct >= 40 ? "idle" : "thinking"} className="size-9" />
              <h1 className="text-2xl font-semibold tracking-tight">{label}</h1>
            </div>
            <p className="mt-1 text-sm text-muted">{note}</p>
            <p className="tabular mt-3 text-[13px] text-muted">
              {attempt.score} of {attempt.total} points · {clock(attempt.seconds)}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Button variant="primary" onClick={onRetake}>
                <RotateCcw className="size-4" />
                Retake
              </Button>
              <Link href="/practice" className={buttonClass("secondary")}>
                All practice tests
              </Link>
            </div>
          </div>
        </div>
      </Panel>

      <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel className="p-5">
          <h2 className="mb-4 text-[13px] font-semibold">By topic</h2>
          <ul className="space-y-3">
            {topics.map((t) => (
              <li key={t.name}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[13px]">
                  <span className="truncate font-medium">{t.name}</span>
                  <span className="tabular shrink-0 text-muted">{t.pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-hover">
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-700", t.pct >= 80 ? "bg-green" : t.pct >= 50 ? "bg-amber" : "bg-red")}
                    style={{ width: `${Math.max(3, t.pct)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="p-5">
          <h2 className="mb-3 text-[13px] font-semibold">What to do next</h2>
          {weak.length ? (
            <div className="space-y-2.5">
              <p className="text-[13px] text-muted">
                Focus on {weak.slice(0, 3).map((t) => t.name).join(", ")}.
              </p>
              <Link href={whiteboardAsk(`Teach me ${weak[0]?.name} for my exam, with a worked example.`)} className={cn(buttonClass("secondary"), "w-full justify-start")}>
                <PenLine className="size-4" />
                Learn {weak[0]?.name} on the whiteboard
              </Link>
              <Link href={`/plans/new?topics=${encodeURIComponent(weak.map((t) => t.name).join(", "))}&title=${encodeURIComponent(test.title)}`} className={cn(buttonClass("secondary"), "w-full justify-start")}>
                <Route className="size-4" />
                Make a study plan for these topics
              </Link>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <Mascot mood="happy" className="size-12 shrink-0" />
              <p className="text-[13px] text-muted">No weak topics this time. Try a harder test, or space out a retake in a few days to make it stick.</p>
            </div>
          )}
        </Panel>
      </div>

      <div className="mb-3 mt-8 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold tracking-tight">Review answers</h2>
        <Segmented
          label="Which answers to show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "missed", label: "Missed" },
          ]}
        />
      </div>
      <div className="space-y-3">
        {shown.length === 0 ? (
          <Panel className="p-6 text-center text-[13px] text-muted">Nothing missed. Every answer earned full points.</Panel>
        ) : null}
        {shown.map((q) => {
          const a = answerById.get(q.id);
          const key = keyById.get(q.id);
          const full = a ? a.points >= a.maxPoints : false;
          const none = !a || a.points === 0;
          const number = questions.indexOf(q) + 1;
          return (
            <Panel key={q.id} className="p-5">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full",
                    full ? "bg-green-soft text-green" : none ? "bg-red-soft text-red" : "bg-amber-soft text-amber",
                  )}
                  aria-label={full ? "Full points" : none ? "No points" : "Partial points"}
                >
                  {full ? <Check className="size-4" /> : none ? <X className="size-4" /> : <CircleDashed className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="whitespace-pre-wrap text-[14.5px] font-medium leading-relaxed">
                      <span className="mr-1.5 text-faint">{number}.</span>
                      {q.prompt}
                    </p>
                    <span className="tabular shrink-0 text-[12.5px] font-semibold text-muted">
                      {a?.points ?? 0}/{q.points}
                    </span>
                  </div>

                  {q.options.length ? (
                    <ul className="mt-3 space-y-1.5">
                      {q.options.map((option) => {
                        const isKey = option === key?.answer;
                        const isPick = option === a?.response;
                        return (
                          <li
                            key={option}
                            className={cn(
                              "flex items-center gap-2 rounded-lg border px-3 py-2 text-[13.5px]",
                              isKey ? "border-green/40 bg-green-soft" : isPick ? "border-red/40 bg-red-soft" : "border-line text-muted",
                            )}
                          >
                            {isKey ? <Check className="size-3.5 shrink-0 text-green" /> : isPick ? <X className="size-3.5 shrink-0 text-red" /> : <span className="size-3.5 shrink-0" />}
                            <span className="flex-1">{option}</span>
                            {isPick ? <span className="text-[11px] font-medium text-muted">Your answer</span> : null}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-lg border border-line p-3">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-faint">Your answer</p>
                        <p className="whitespace-pre-wrap text-[13.5px]">{a?.response || <span className="text-faint">No answer</span>}</p>
                      </div>
                      <div className="rounded-lg border border-green/30 bg-green-soft/50 p-3">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-green">{q.type === "written" ? "Model answer" : "Answer"}</p>
                        <p className="whitespace-pre-wrap text-[13.5px]">{key?.answer}</p>
                      </div>
                    </div>
                  )}

                  {a?.feedback && a.feedback !== "No answer given." ? (
                    <p className="mt-3 flex gap-2 rounded-lg bg-accent-soft px-3 py-2 text-[13px]">
                      <Mascot mood={full ? "happy" : "idle"} animated={false} className="size-5 shrink-0" />
                      <span>{a.feedback}</span>
                    </p>
                  ) : null}
                  {key?.explanation ? <p className="mt-2 text-[13px] text-muted">{key.explanation}</p> : null}
                  {!full ? (
                    <Link
                      href={whiteboardAsk(
                        `Explain this question step by step: ${q.prompt}${q.options.length ? ` Options: ${q.options.join("; ")}.` : ""} The correct answer is: ${key?.answer ?? ""}.${a?.response ? ` I answered: ${a.response}.` : ""}`,
                      )}
                      className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent-text hover:underline"
                    >
                      <PenLine className="size-3.5" />
                      Explain it on the whiteboard
                    </Link>
                  ) : null}
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
      <p className="mt-4 text-center text-xs text-faint">
        {plural(questions.length, "question")} · written answers graded by AI. If a grade looks wrong, trust the model answer and your teacher.
      </p>
    </div>
  );
}

function ScoreRing({ pct }: { pct: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const tone = pct >= 80 ? "var(--green)" : pct >= 50 ? "var(--amber)" : "var(--red)";
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--hover)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 1s var(--ease-out-soft)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="tabular text-3xl font-semibold tracking-tight">{pct}%</span>
      </div>
    </div>
  );
}
