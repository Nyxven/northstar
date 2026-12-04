"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw, Shapes, Timer, X } from "lucide-react";
import { AR_KIND_LABEL, letter, makeRound, type ArKind, type ArQuestion, type Figure } from "@/lib/abstract-reasoning";
import { logStudySession } from "@/lib/actions/study";
import { cn } from "@/lib/utils";
import { readStore, writeStore } from "@/components/flashcards/study-shell";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Mascot } from "@/components/ui/mascot";
import { Badge, Panel, Progress, Segmented } from "@/components/ui/primitives";
import { FigureTile } from "./figure";

type Mode = ArKind | "mix";
const MODES: { value: Mode; label: string }[] = [
  { value: "mix", label: "Mix" },
  { value: "figure", label: "Figure series" },
  { value: "matrix", label: "Matrices" },
  { value: "odd", label: "Odd one out" },
  { value: "number", label: "Number series" },
  { value: "letter", label: "Letter series" },
];
const LENGTH = 10;

type Answer = { kind: ArKind; picked: number; correct: boolean };

function seconds(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function AbstractPractice({ initial }: { initial: Mode }) {
  const [mode, setMode] = React.useState<Mode>(initial);
  const [level, setLevel] = React.useState<"1" | "2">("1");
  const [phase, setPhase] = React.useState<"ready" | "playing" | "done">("ready");
  const [questions, setQuestions] = React.useState<ArQuestion[]>([]);
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Answer[]>([]);
  const [startedAt, setStartedAt] = React.useState(0);
  const [now, setNow] = React.useState(0);
  const [finishedMs, setFinishedMs] = React.useState(0);
  const [best, setBest] = React.useState<number | null>(null);
  const bestKey = `northstar.ar.best.${mode}`;

  React.useEffect(() => {
    setBest(readStore<{ best: number }>(bestKey)?.best ?? null);
  }, [bestKey]);

  React.useEffect(() => {
    if (phase !== "playing") return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [phase]);

  const question = questions[index];
  const answered = answers[index];

  function start() {
    setQuestions(makeRound(mode, LENGTH, level === "2" ? 2 : 1));
    setIndex(0);
    setAnswers([]);
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setPhase("playing");
  }

  const choose = React.useCallback(
    (i: number) => {
      if (!question || answered || i < 0 || i >= question.options.length) return;
      setAnswers((prev) => {
        const next = [...prev];
        next[index] = { kind: question.kind, picked: i, correct: i === question.answer };
        return next;
      });
    },
    [question, answered, index],
  );

  const finish = React.useCallback(() => {
    const ms = Date.now() - startedAt;
    setFinishedMs(ms);
    setPhase("done");
    const score = answers.filter((a) => a?.correct).length;
    if (best === null || score > best) {
      setBest(score);
      writeStore(bestKey, { best: score });
    }
    if (score / LENGTH >= 0.8) fireConfetti();
    const minutes = Math.round(ms / 60000);
    if (minutes >= 1) {
      void logStudySession({ kind: "manual", minutes, note: `Abstract reasoning practice (${MODES.find((m) => m.value === mode)?.label}): ${score}/${LENGTH}` });
    }
  }, [answers, best, bestKey, mode, startedAt]);

  const advance = React.useCallback(() => {
    if (!answered) return;
    if (index + 1 >= questions.length) finish();
    else setIndex(index + 1);
  }, [answered, index, questions.length, finish]);

  React.useEffect(() => {
    if (phase !== "playing") return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "Enter") return advance();
      const k = e.key.toLowerCase();
      const n = /^[1-5]$/.test(k) ? Number(k) - 1 : /^[a-e]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
      if (n >= 0) choose(n);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, advance, choose]);

  if (phase === "ready") {
    return (
      <Panel className="mx-auto max-w-2xl p-6 sm:p-7">
        <div className="flex items-start gap-4">
          <Mascot mood="happy" className="size-16 shrink-0" />
          <div>
            <p className="text-[17px] font-semibold tracking-tight">Ten questions, one rule each</p>
            <p className="mt-1 text-[13.5px] text-muted">
              Look for what changes from one figure to the next: rotation, number of sides, shading, dots, position. Answer with a tap, or press A–E and Enter.
            </p>
          </div>
        </div>
        <p className="mb-2 mt-6 text-[13px] font-medium">Question type</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMode(m.value)}
              aria-pressed={mode === m.value}
              className={cn(
                "h-9 rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                mode === m.value ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong hover:text-fg",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
        {mode === "figure" || mode === "matrix" || mode === "mix" ? (
          <div className="mt-5">
            <p className="mb-2 text-[13px] font-medium">Difficulty</p>
            <Segmented
              label="Difficulty"
              value={level}
              onChange={setLevel}
              options={[
                { value: "1", label: "Standard" },
                { value: "2", label: "Harder (more rules at once)" },
              ]}
            />
          </div>
        ) : null}
        {best !== null ? <p className="mt-5 text-[13px] text-muted">Your best here: <span className="font-semibold text-fg">{best}/{LENGTH}</span></p> : null}
        <Button variant="primary" size="lg" className="mt-6 w-full" onClick={start}>
          Start practice
        </Button>
      </Panel>
    );
  }

  if (phase === "done") {
    const score = answers.filter((a) => a?.correct).length;
    const byKind = new Map<ArKind, { right: number; total: number }>();
    answers.forEach((a) => {
      const row = byKind.get(a.kind) ?? { right: 0, total: 0 };
      row.total++;
      if (a.correct) row.right++;
      byKind.set(a.kind, row);
    });
    const weakest = [...byKind.entries()].filter(([, v]) => v.right < v.total).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
    return (
      <Panel className="mx-auto max-w-xl p-7 text-center">
        <Mascot mood={score >= 8 ? "happy" : "thinking"} className="mx-auto size-20" />
        <p className="mt-3 text-[13px] font-medium uppercase tracking-wide text-muted">{score >= 8 ? "Sharp eyes!" : score >= 5 ? "Good work" : "Keep at it"}</p>
        <p className="tabular mt-1 text-[40px] font-semibold tracking-tight">
          {score}/{LENGTH}
        </p>
        <p className="text-[13px] text-muted">in {seconds(finishedMs)}{best !== null ? ` · best ${best}/${LENGTH}` : ""}</p>
        <div className="mx-auto mt-5 max-w-sm space-y-2 text-left">
          {[...byKind.entries()].map(([kind, v]) => (
            <div key={kind} className="flex items-center gap-3 text-[13px]">
              <span className="w-32 shrink-0 text-muted">{AR_KIND_LABEL[kind]}</span>
              <Progress value={(v.right / v.total) * 100} tone={v.right === v.total ? "green" : "accent"} className="flex-1" />
              <span className="tabular w-10 text-right font-medium">
                {v.right}/{v.total}
              </span>
            </div>
          ))}
        </div>
        {weakest ? (
          <p className="mt-5 text-[13px] text-muted">
            Lowest: <span className="font-medium text-fg">{AR_KIND_LABEL[weakest[0]]}</span>. Read its guide in the{" "}
            <Link href="/review?track=abstract" className="text-accent-text underline-offset-2 hover:underline">
              review tracker
            </Link>
            , then try a round of just that type.
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          {weakest ? (
            <Button
              className="flex-1"
              onClick={() => {
                setMode(weakest[0]);
                setPhase("ready");
              }}
            >
              Practise {AR_KIND_LABEL[weakest[0]].toLowerCase()}
            </Button>
          ) : null}
          <Button variant="primary" className="flex-1" onClick={start}>
            <RotateCcw className="size-4" />
            New round
          </Button>
        </div>
      </Panel>
    );
  }

  if (!question) return null;
  const isFigure = question.kind === "figure" || question.kind === "matrix" || question.kind === "odd";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center gap-3">
        <Badge tone="blue">
          <Shapes className="size-3" />
          {AR_KIND_LABEL[question.kind]}
        </Badge>
        <span className="text-[13px] text-muted">
          Question {index + 1} of {questions.length}
        </span>
        <span className="tabular ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-muted">
          <Timer className="size-3.5" />
          {seconds(now - startedAt)}
        </span>
      </div>
      <Progress value={(index / questions.length) * 100} className="mb-5" label="Round progress" />

      <Panel className="p-5 sm:p-6">
        <p className="text-[15px] font-semibold tracking-tight">{question.prompt}</p>

        {question.kind === "figure" ? (
          <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
            {question.cells.map((f, i) => (
              <Cell key={i} figure={f} label={`Figure ${i + 1}`} />
            ))}
            <div className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line-strong text-xl font-semibold text-faint">?</div>
          </div>
        ) : question.kind === "matrix" ? (
          <div className="mx-auto mt-4 grid max-w-xs grid-cols-3 gap-2">
            {question.cells.map((f, i) =>
              f ? (
                <Cell key={i} figure={f} label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`} />
              ) : (
                <div key={i} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line-strong text-xl font-semibold text-faint">
                  ?
                </div>
              ),
            )}
          </div>
        ) : question.kind === "number" || question.kind === "letter" ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {question.terms.map((t, i) => (
              <span key={i} className="tabular grid h-12 min-w-12 place-items-center rounded-xl border border-line bg-bg px-3 text-[18px] font-semibold">
                {t}
              </span>
            ))}
            <span className="grid h-12 min-w-12 place-items-center rounded-xl border-2 border-dashed border-line-strong px-3 text-[18px] font-semibold text-faint">?</span>
          </div>
        ) : null}

        <div
          className={cn(
            "mt-6 grid gap-2.5",
            question.kind === "odd" ? "grid-cols-3 sm:grid-cols-5" : isFigure ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-4",
          )}
        >
          {question.options.map((option, i) => {
            const isAnswer = i === question.answer;
            const isPicked = answered?.picked === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={Boolean(answered)}
                aria-label={`Option ${letter(i)}`}
                className={cn(
                  "relative rounded-xl border-2 bg-surface p-2 text-left transition-colors",
                  !answered && "border-line hover:border-accent hover:bg-accent-soft/40",
                  answered && isAnswer && "border-green bg-green-soft",
                  answered && isPicked && !isAnswer && "border-red bg-red-soft",
                  answered && !isAnswer && !isPicked && "border-line opacity-60",
                )}
              >
                <span className="absolute left-2 top-1.5 text-[11px] font-semibold text-muted">{letter(i)}</span>
                {typeof option === "string" ? (
                  <span className="tabular block py-3 text-center text-[18px] font-semibold">{option}</span>
                ) : (
                  <FigureTile figure={option as Figure} className="mx-auto mt-2 w-full max-w-28 text-fg" label={`Option ${letter(i)}`} />
                )}
                {answered && isAnswer ? <Check className="absolute right-2 top-1.5 size-4 text-green" /> : null}
                {answered && isPicked && !isAnswer ? <X className="absolute right-2 top-1.5 size-4 text-red" /> : null}
              </button>
            );
          })}
        </div>

        {answered ? (
          <div className={cn("mt-5 rounded-xl border px-4 py-3 text-[13.5px] leading-relaxed animate-rise", answered.correct ? "border-green/30 bg-green-soft" : "border-red/30 bg-red-soft")}>
            <p className="font-semibold">{answered.correct ? "Correct." : `Not quite. The answer is ${letter(question.answer)}.`}</p>
            <p className="mt-0.5 text-fg/85">{question.explanation}</p>
          </div>
        ) : null}

        <div className="mt-5 flex justify-end">
          <Button variant="primary" onClick={advance} disabled={!answered}>
            {index + 1 >= questions.length ? "See results" : "Next"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Panel>
    </div>
  );
}

function Cell({ figure, label }: { figure: Figure | null; label: string }) {
  if (!figure) return null;
  return (
    <div className="aspect-square rounded-xl border border-line bg-bg p-1.5 text-fg">
      <FigureTile figure={figure} className="size-full" label={label} />
    </div>
  );
}
