"use client";

import * as React from "react";
import Link from "next/link";
import { Check, GraduationCap, RotateCcw, X } from "lucide-react";
import { completePlanItem } from "@/lib/actions/plans";
import { choicesFor, gradeTyped, shuffle, sides, typeable, type AnswerWith, type StudyCard } from "@/lib/study-modes";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { Mascot } from "@/components/ui/mascot";
import { Panel } from "@/components/ui/primitives";
import { StudyTopBar, readStore, useStudyClock, writeStore } from "./study-shell";

/** 0 not studied or missed, 1 familiar (right once), 2 mastered. */
type Level = 0 | 1 | 2;
type Options = { answerWith: AnswerWith; choice: boolean; written: boolean };
type Saved = { levels: Record<string, Level>; round: number; options: Options };

const ROUND_SIZE = 7;
const DEFAULT_OPTIONS: Options = { answerWith: "back", choice: true, written: true };

type Question = {
  cardId: string;
  type: "choice" | "written";
  prompt: string;
  answer: string;
  promptLabel: string;
  answerLabel: string;
  options: string[];
};

type Feedback = { correct: boolean; typo: boolean; picked: string | null; typed: string | null };

/**
 * Learn, like Quizlet's: rounds of up to seven cards. A new card is asked as
 * multiple choice; once it is answered right it comes back as a written
 * question, and answering that right masters it. Misses come back later in
 * the same round. Progress is remembered on this device.
 */
export function Learn({ deck, cards, planItemId }: { deck: { id: string; name: string }; cards: StudyCard[]; planItemId?: string }) {
  const storeKey = `northstar.learn.${deck.id}`;
  const clock = useStudyClock(deck.id);
  const [levels, setLevels] = React.useState<Record<string, Level>>({});
  const [roundNo, setRoundNo] = React.useState(1);
  const [options, setOptions] = React.useState<Options>(DEFAULT_OPTIONS);
  const [queue, setQueueState] = React.useState<string[]>([]);
  const [step, setStep] = React.useState(0);
  /* The queue is read from timers after an answer, so a ref keeps it current. */
  const queueRef = React.useRef<string[]>([]);
  const levelsRef = React.useRef<Record<string, Level>>({});
  const setQueue = (next: string[]) => {
    queueRef.current = next;
    setQueueState(next);
  };
  const [roundIds, setRoundIds] = React.useState<string[]>([]);
  const [missed, setMissed] = React.useState<Set<string>>(new Set());
  const [question, setQuestion] = React.useState<Question | null>(null);
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [typed, setTyped] = React.useState("");
  const [phase, setPhase] = React.useState<"loading" | "question" | "summary" | "done">("loading");
  const [optionsOpen, setOptionsOpen] = React.useState(false);
  const planDone = React.useRef(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const byId = React.useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const level = (id: string): Level => levels[id] ?? 0;
  const commitLevels = (next: Record<string, Level>) => {
    levelsRef.current = next;
    setLevels(next);
  };
  const counts = {
    mastered: cards.filter((c) => level(c.id) === 2).length,
    familiar: cards.filter((c) => level(c.id) === 1).length,
    fresh: cards.filter((c) => level(c.id) === 0).length,
  };

  const save = React.useCallback((next: Partial<Saved> & { levels: Record<string, Level> }) => writeStore(storeKey, { round: roundNo, options, ...next }), [storeKey, roundNo, options]);

  function makeQuestion(cardId: string, lv: Level, opts: Options): Question | null {
    const card = byId.get(cardId);
    if (!card) return null;
    const s = sides(card, opts.answerWith);
    const canChoose = opts.choice && cards.length >= 2;
    const canWrite = opts.written && typeable(s.answer);
    const type: Question["type"] = lv === 0 ? (canChoose ? "choice" : "written") : canWrite ? "written" : "choice";
    const finalType = type === "written" && !opts.written && canChoose ? "choice" : type;
    return {
      cardId,
      type: finalType,
      prompt: s.prompt,
      answer: s.answer,
      promptLabel: s.answerSide === "back" ? "Term" : "Definition",
      answerLabel: s.answerSide === "back" ? "definition" : "term",
      options: finalType === "choice" ? choicesFor(card, cards, s.answerSide) : [],
    };
  }

  function startRound(currentLevels: Record<string, Level>, opts: Options) {
    const remaining = cards.filter((c) => (currentLevels[c.id] ?? 0) < 2);
    if (remaining.length === 0) {
      setPhase("done");
      return;
    }
    /* Cards already familiar first, so a round finishes what it started, then new ones. */
    const familiar = shuffle(remaining.filter((c) => currentLevels[c.id] === 1));
    const fresh = shuffle(remaining.filter((c) => (currentLevels[c.id] ?? 0) === 0));
    const ids = [...familiar, ...fresh].slice(0, ROUND_SIZE).map((c) => c.id);
    setRoundIds(ids);
    setQueue(ids.slice(1));
    setMissed(new Set());
    setFeedback(null);
    setTyped("");
    setQuestion(makeQuestion(ids[0] as string, currentLevels[ids[0] as string] ?? 0, opts));
    setStep((n) => n + 1);
    setPhase("question");
  }

  /* Restore progress on this device, keeping only cards still in the deck. */
  React.useEffect(() => {
    const saved = readStore<Saved>(storeKey);
    const restored: Record<string, Level> = {};
    for (const card of cards) {
      const lv = saved?.levels?.[card.id];
      if (lv === 1 || lv === 2) restored[card.id] = lv;
    }
    const opts = { ...DEFAULT_OPTIONS, ...(saved?.options ?? {}) };
    commitLevels(restored);
    setOptions(opts);
    setRoundNo(saved?.round ?? 1);
    startRound(restored, opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on open
  }, []);

  React.useEffect(() => {
    if (phase === "question" && question?.type === "written" && !feedback) inputRef.current?.focus();
  }, [phase, question, feedback]);

  React.useEffect(() => {
    if (phase !== "done") return;
    fireConfetti();
    clock.finish();
    if (planItemId && !planDone.current) {
      planDone.current = true;
      void completePlanItem({ itemId: planItemId });
    }
  }, [phase, planItemId, clock]);

  function answer(correct: boolean, picked: string | null, typedAnswer: string | null, typo = false) {
    if (!question || feedback) return;
    clock.answered();
    const current = level(question.cardId);
    const next: Level = correct ? (question.type === "written" ? 2 : current === 0 ? 1 : 2) : 0;
    const nextLevels = { ...levelsRef.current, [question.cardId]: next };
    commitLevels(nextLevels);
    save({ levels: nextLevels });
    setFeedback({ correct, typo, picked, typed: typedAnswer });
    if (!correct) {
      setMissed((m) => new Set(m).add(question.cardId));
      /* A miss comes back at the end of this round. */
      if (!queueRef.current.includes(question.cardId)) setQueue([...queueRef.current, question.cardId]);
    } else {
      window.setTimeout(() => advance(nextLevels), typo ? 1600 : 850);
    }
  }

  function advance(currentLevels = levelsRef.current) {
    setFeedback(null);
    setTyped("");
    const [nextId, ...rest] = queueRef.current;
    if (!nextId) {
      setQuestion(null);
      setQueue([]);
      setPhase(cards.every((c) => (currentLevels[c.id] ?? 0) === 2) ? "done" : "summary");
      return;
    }
    setQueue(rest);
    setQuestion(makeQuestion(nextId, currentLevels[nextId] ?? 0, options));
    setStep((n) => n + 1);
  }

  function override() {
    if (!question || !feedback || feedback.correct) return;
    const nextLevels = { ...levelsRef.current, [question.cardId]: 2 as Level };
    commitLevels(nextLevels);
    save({ levels: nextLevels });
    setMissed((m) => {
      const copy = new Set(m);
      copy.delete(question.cardId);
      return copy;
    });
    setQueue(queueRef.current.filter((id) => id !== question.cardId));
    setFeedback({ ...feedback, correct: true });
    window.setTimeout(() => advance(nextLevels), 500);
  }

  /* Keyboard: 1 to 4 picks an option; Enter or Space continues after a miss. */
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (optionsOpen) return;
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea");
      if (phase === "question" && question?.type === "choice" && !feedback && /^[1-9]$/.test(e.key)) {
        const option = question.options[Number(e.key) - 1];
        if (option !== undefined) answer(option === question.answer, option, null);
      } else if (phase === "question" && feedback && !feedback.correct && (e.key === "Enter" || (e.key === " " && !typing))) {
        e.preventDefault();
        advance();
      } else if (phase === "summary" && e.key === "Enter") {
        nextRound();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function nextRound() {
    const n = roundNo + 1;
    setRoundNo(n);
    writeStore(storeKey, { levels: levelsRef.current, round: n, options });
    startRound(levelsRef.current, options);
  }

  function restart(opts = options) {
    commitLevels({});
    setRoundNo(1);
    writeStore(storeKey, { levels: {}, round: 1, options: opts });
    clock.restart();
    planDone.current = false;
    startRound({}, opts);
  }

  const card = question ? byId.get(question.cardId) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <StudyTopBar mode="Learn" icon={<GraduationCap />} deck={deck} onOptions={() => setOptionsOpen(true)} />

      <ProgressBar total={cards.length} mastered={counts.mastered} familiar={counts.familiar} />
      <div className="mb-5 mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          <span className="font-medium text-green">{counts.mastered} mastered</span> · <span className="font-medium text-amber">{counts.familiar} familiar</span> ·{" "}
          {counts.fresh} not studied
        </span>
        {phase === "question" ? (
          <span className="tabular">
            Round {roundNo} · {roundIds.filter((id) => !queue.includes(id) && id !== question?.cardId).length} of {roundIds.length} done
          </span>
        ) : null}
      </div>

      {phase === "question" && question && card ? (
        <Panel className="animate-rise p-5 sm:p-7" key={step}>
          <p className="text-[12px] font-semibold uppercase tracking-wide text-faint">{question.promptLabel}</p>
          <p className="mt-2 min-h-16 whitespace-pre-wrap break-words text-[18px] font-medium leading-relaxed sm:text-[20px]">{question.prompt}</p>

          {question.type === "choice" ? (
            <>
              <p className="mb-3 mt-6 text-[13px] font-semibold text-muted">
                {feedback ? (feedback.correct ? "Great job!" : "Not quite, you're still learning!") : `Choose the matching ${question.answerLabel}`}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {question.options.map((option, i) => {
                  const isAnswer = option === question.answer;
                  const picked = feedback?.picked === option;
                  return (
                    <button
                      key={`${i}-${option}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => answer(isAnswer, option, null)}
                      className={cn(
                        "flex min-h-14 items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-[14px] transition-colors",
                        !feedback && "border-line hover:border-line-strong hover:bg-hover/50",
                        feedback && isAnswer && "border-green bg-green-soft",
                        feedback && picked && !isAnswer && "border-red bg-red-soft",
                        feedback && !isAnswer && !picked && "border-line opacity-55",
                      )}
                    >
                      <span
                        className={cn(
                          "tabular grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold",
                          feedback && isAnswer ? "bg-green text-white" : feedback && picked ? "bg-red text-white" : "bg-hover text-muted",
                        )}
                      >
                        {feedback && isAnswer ? <Check className="size-3.5" /> : feedback && picked ? <X className="size-3.5" /> : i + 1}
                      </span>
                      <span className="min-w-0 whitespace-pre-wrap break-words">{option}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-6">
              <p className="mb-3 text-[13px] font-semibold text-muted">
                {feedback ? (feedback.correct ? (feedback.typo ? "Correct, with a small typo" : "Great job!") : "Not quite, you're still learning!") : `Type the ${question.answerLabel}`}
              </p>
              {!feedback ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!typed.trim()) return;
                    const verdict = gradeTyped(typed, question.answer);
                    answer(verdict !== "wrong", null, typed, verdict === "typo");
                  }}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <Input ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type the answer" aria-label="Your answer" className="h-11 flex-1 text-[15px]" autoComplete="off" />
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => answer(false, null, "")}>
                      Don&apos;t know?
                    </Button>
                    <Button type="submit" variant="primary" disabled={!typed.trim()}>
                      Answer
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2">
                  {feedback.typed ? (
                    <div className={cn("rounded-xl border-2 px-4 py-3 text-[14px]", feedback.correct ? "border-green bg-green-soft" : "border-red bg-red-soft")}>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Your answer</p>
                      <p className="mt-0.5 whitespace-pre-wrap break-words">{feedback.typed}</p>
                    </div>
                  ) : null}
                  {!feedback.correct || feedback.typo ? (
                    <div className="rounded-xl border-2 border-green bg-green-soft px-4 py-3 text-[14px]">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Correct answer</p>
                      <p className="mt-0.5 whitespace-pre-wrap break-words">{question.answer}</p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}

          {feedback && !feedback.correct ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              {question.type === "written" && feedback.typed ? (
                <button type="button" onClick={override} className="text-[13px] font-medium text-accent-text hover:underline">
                  Override: I was correct
                </button>
              ) : (
                <span className="text-xs text-faint">This card comes back later in the round.</span>
              )}
              <Button variant="primary" onClick={() => advance()}>
                Continue
              </Button>
            </div>
          ) : null}
        </Panel>
      ) : null}

      {phase === "summary" ? (
        <Panel className="animate-rise p-6 text-center sm:p-8">
          <Mascot mood="happy" className="mx-auto size-16" />
          <p className="mt-3 text-[18px] font-semibold tracking-tight">Round {roundNo} done. Keep going!</p>
          <p className="mt-1 text-[13px] text-muted">
            {plural(counts.mastered, "card")} mastered out of {cards.length}.
          </p>
          <ul className="mx-auto mt-5 max-w-md divide-y divide-line rounded-xl border border-line text-left text-[13px]">
            {roundIds.map((id) => {
              const c = byId.get(id);
              if (!c) return null;
              const wasMissed = missed.has(id);
              return (
                <li key={id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", wasMissed ? "bg-amber-soft text-amber" : "bg-green-soft text-green")}>
                    {wasMissed ? <RotateCcw className="size-3" /> : <Check className="size-3" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{c.front}</span>
                  <span className="text-xs text-muted">{level(id) === 2 ? "Mastered" : level(id) === 1 ? "Familiar" : "Still learning"}</span>
                </li>
              );
            })}
          </ul>
          <Button variant="primary" size="lg" className="mt-6" onClick={nextRound}>
            Continue to round {roundNo + 1}
          </Button>
        </Panel>
      ) : null}

      {phase === "done" ? (
        <Panel className="animate-rise p-6 text-center sm:p-10">
          <Mascot mood="happy" className="mx-auto size-20" />
          <p className="mt-3 text-[20px] font-semibold tracking-tight">You&apos;ve mastered all {plural(cards.length, "card")}!</p>
          <p className="mt-1 text-[13px] text-muted">Lock it in with a practice test, or race the clock in Match.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href={`/flashcards/${deck.id}/test`} className={buttonClass("primary")}>
              Take a practice test
            </Link>
            <Link href={`/flashcards/${deck.id}/match`} className={buttonClass("secondary")}>
              Play Match
            </Link>
            <Button variant="ghost" onClick={() => restart()}>
              <RotateCcw className="size-4" />
              Learn again
            </Button>
          </div>
        </Panel>
      ) : null}

      <OptionsDialog
        open={optionsOpen}
        onOpenChange={setOptionsOpen}
        options={options}
        onSave={(next) => {
          setOptions(next);
          writeStore(storeKey, { levels, round: roundNo, options: next });
          if (phase === "question" && question && !feedback) setQuestion(makeQuestion(question.cardId, level(question.cardId), next));
        }}
        onRestart={() => restart()}
      />
    </div>
  );
}

export function ProgressBar({ total, mastered, familiar }: { total: number; mastered: number; familiar: number }) {
  const m = total ? (mastered / total) * 100 : 0;
  const f = total ? (familiar / total) * 100 : 0;
  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-hover" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={mastered} aria-label="Cards mastered">
      <div className="h-full bg-green transition-[width] duration-500" style={{ width: `${m}%` }} />
      <div className="h-full bg-amber transition-[width] duration-500" style={{ width: `${f}%` }} />
    </div>
  );
}

function OptionsDialog({
  open,
  onOpenChange,
  options,
  onSave,
  onRestart,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: Options;
  onSave: (options: Options) => void;
  onRestart: () => void;
}) {
  const [draft, setDraft] = React.useState(options);
  React.useEffect(() => {
    if (open) setDraft(options);
  }, [open, options]);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Learn options"
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              onRestart();
              onOpenChange(false);
            }}
          >
            <RotateCcw className="size-4" />
            Restart progress
          </Button>
          <Button
            variant="primary"
            disabled={!draft.choice && !draft.written}
            onClick={() => {
              onSave(draft);
              onOpenChange(false);
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5 text-[13.5px]">
        <fieldset>
          <legend className="mb-2 font-medium">Answer with</legend>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["back", "Definition"],
                ["front", "Term"],
                ["both", "Both"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={draft.answerWith === value}
                onClick={() => setDraft({ ...draft, answerWith: value })}
                className={cn("h-9 rounded-[10px] border px-3.5 font-medium transition-colors", draft.answerWith === value ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong")}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-medium">Question types</legend>
          <div className="space-y-2">
            {(
              [
                ["choice", "Multiple choice", "Pick the answer from four options."],
                ["written", "Written", "Type the answer. Long answers are asked as multiple choice."],
              ] as const
            ).map(([key, label, hint]) => (
              <label key={key} className="flex items-start gap-3">
                <input type="checkbox" checked={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })} className="mt-1 size-4 accent-[var(--accent)]" />
                <span>
                  <span className="font-medium">{label}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          {!draft.choice && !draft.written ? <p className="mt-2 text-xs text-red">Choose at least one question type.</p> : null}
        </fieldset>
      </div>
    </Dialog>
  );
}
