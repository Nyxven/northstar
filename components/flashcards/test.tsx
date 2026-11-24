"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ClipboardCheck, RotateCcw, X } from "lucide-react";
import { buildTest, gradeTyped, questionPoints, TEST_TYPE_LABEL, type AnswerWith, type StudyCard, type TestQuestion, type TestType } from "@/lib/study-modes";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/field";
import { Mascot } from "@/components/ui/mascot";
import { Panel } from "@/components/ui/primitives";
import { StudyTopBar, readStore, useStudyClock, writeStore } from "./study-shell";

type Settings = { count: number; answerWith: AnswerWith; types: TestType[] };
/** Per question: the chosen option, typed text, true/false, or for matching a map of card id to chosen answer. */
type Answers = Record<string, string | boolean | Record<string, string>>;

const ALL_TYPES: TestType[] = ["true_false", "multiple_choice", "matching", "written"];

function earned(q: TestQuestion, a: Answers[string] | undefined) {
  if (a === undefined) return 0;
  if (q.kind === "true_false") return a === q.isTrue ? 1 : 0;
  if (q.kind === "multiple_choice") return a === q.answer ? 1 : 0;
  if (q.kind === "written") return typeof a === "string" && gradeTyped(a, q.answer) !== "wrong" ? 1 : 0;
  const picks = (a ?? {}) as Record<string, string>;
  return q.items.filter((item) => picks[item.cardId] === item.answer).length;
}

function answered(q: TestQuestion, a: Answers[string] | undefined) {
  if (a === undefined || a === "") return false;
  if (q.kind === "matching") return q.items.every((item) => Boolean((a as Record<string, string>)[item.cardId]));
  return true;
}

/**
 * Test, like Quizlet's: pick how many questions, which side to answer with and
 * which question types, then take a generated test and see a graded review.
 */
export function FlashcardTest({ deck, cards }: { deck: { id: string; name: string }; cards: StudyCard[] }) {
  const storeKey = `northstar.test.${deck.id}`;
  const clock = useStudyClock(deck.id);
  const [settings, setSettings] = React.useState<Settings>({
    count: Math.min(20, cards.length),
    answerWith: "back",
    types: cards.length >= 4 ? ["true_false", "multiple_choice", "written"] : ["multiple_choice", "written"],
  });
  const [questions, setQuestions] = React.useState<TestQuestion[] | null>(null);
  const [answers, setAnswers] = React.useState<Answers>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [started, setStarted] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const [onlyMissed, setOnlyMissed] = React.useState(false);

  React.useEffect(() => {
    const saved = readStore<Partial<Settings>>(storeKey);
    if (saved)
      setSettings((s) => ({
        count: Math.max(1, Math.min(cards.length, saved.count ?? s.count)),
        answerWith: saved.answerWith ?? s.answerWith,
        types: (saved.types ?? s.types).filter((t) => ALL_TYPES.includes(t)),
      }));
  }, [storeKey, cards.length]);

  function start() {
    writeStore(storeKey, settings);
    setQuestions(buildTest(cards, settings));
    setAnswers({});
    setSubmitted(false);
    setOnlyMissed(false);
    setStarted(Date.now());
    clock.restart();
    window.scrollTo({ top: 0 });
  }

  const total = questions?.reduce((sum, q) => sum + questionPoints(q), 0) ?? 0;
  const score = questions?.reduce((sum, q) => sum + earned(q, answers[q.id]), 0) ?? 0;
  const unanswered = questions?.filter((q) => !answered(q, answers[q.id])).length ?? 0;

  function submit() {
    if (!questions) return;
    setConfirmOpen(false);
    setSubmitted(true);
    setSeconds(Math.round((Date.now() - started) / 1000));
    for (let i = 0; i < total; i++) clock.answered();
    clock.finish();
    if (total > 0 && score / total >= 0.8) fireConfetti();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Setup ---------- */
  if (!questions) {
    return (
      <div className="mx-auto max-w-2xl">
        <StudyTopBar mode="Test" icon={<ClipboardCheck />} deck={deck} />
        <Panel className="p-5 sm:p-7">
          <p className="text-[18px] font-semibold tracking-tight">Set up your test</p>
          <p className="mt-1 text-[13px] text-muted">Questions come from the {plural(cards.length, "card")} in this set.</p>
          <div className="mt-6 space-y-5 text-[13.5px]">
            <label className="flex items-center justify-between gap-4">
              <span className="font-medium">
                Questions <span className="font-normal text-muted">(max {cards.length})</span>
              </span>
              <Input
                type="number"
                min={1}
                max={cards.length}
                value={settings.count}
                onChange={(e) => setSettings({ ...settings, count: Math.max(1, Math.min(cards.length, Number(e.target.value) || 1)) })}
                className="h-9 w-24 text-center"
                aria-label="Number of questions"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span className="font-medium">Answer with</span>
              <Select value={settings.answerWith} onChange={(e) => setSettings({ ...settings, answerWith: e.target.value as AnswerWith })} className="w-40" aria-label="Answer with">
                <option value="back">Definition</option>
                <option value="front">Term</option>
                <option value="both">Both</option>
              </Select>
            </label>
            <div className="border-t border-line pt-5">
              <p className="mb-3 font-medium">Question types</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {ALL_TYPES.map((type) => {
                  const on = settings.types.includes(type);
                  const disabled = (type === "matching" && cards.length < 3) || ((type === "multiple_choice" || type === "true_false") && cards.length < 2);
                  return (
                    <button
                      key={type}
                      type="button"
                      role="switch"
                      aria-checked={on}
                      disabled={disabled}
                      onClick={() => setSettings({ ...settings, types: on ? settings.types.filter((t) => t !== type) : [...settings.types, type] })}
                      className={cn(
                        "flex h-11 items-center justify-between rounded-xl border-2 px-4 font-medium transition-colors disabled:opacity-40",
                        on ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong",
                      )}
                    >
                      {TEST_TYPE_LABEL[type]}
                      <span className={cn("grid size-5 place-items-center rounded-md border", on ? "border-accent bg-accent text-white" : "border-line-strong")}>
                        {on ? <Check className="size-3.5" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <Button variant="primary" size="lg" className="mt-7 w-full" disabled={settings.types.length === 0} onClick={start}>
            Start test
          </Button>
        </Panel>
      </div>
    );
  }

  /* ---------- Results header ---------- */
  const percent = total ? Math.round((score / total) * 100) : 0;
  const missedCards = submitted ? questions.filter((q) => earned(q, answers[q.id]) < questionPoints(q)) : [];
  const shown = submitted && onlyMissed ? missedCards : questions;
  let number = 0;

  return (
    <div className="mx-auto max-w-3xl">
      <StudyTopBar mode="Test" icon={<ClipboardCheck />} deck={deck}>
        {!submitted ? (
          <span className="tabular hidden text-xs text-muted sm:inline">
            {questions.length - unanswered} of {questions.length} answered
          </span>
        ) : null}
      </StudyTopBar>

      {submitted ? (
        <Panel className="mb-6 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-6">
            <ScoreRing percent={percent} />
            <div className="min-w-0 flex-1">
              <p className="text-[19px] font-semibold tracking-tight">
                {percent >= 90 ? "Outstanding!" : percent >= 75 ? "You're doing great!" : percent >= 50 ? "Good effort, keep practising." : "Keep going. Learn mode will help."}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                <span className="font-medium text-green">{score} correct</span> · <span className="font-medium text-red">{total - score} incorrect</span> · {Math.max(1, Math.round(seconds / 60))} min
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/flashcards/${deck.id}/learn`} className={buttonClass("primary", "sm")}>
                  Practise with Learn
                </Link>
                <Button variant="secondary" size="sm" onClick={start}>
                  <RotateCcw className="size-3.5" />
                  Take a new test
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setQuestions(null)}>
                  Change options
                </Button>
              </div>
            </div>
            <Mascot mood={percent >= 75 ? "happy" : percent >= 50 ? "idle" : "oops"} className="hidden size-16 sm:block" />
          </div>
          {missedCards.length > 0 ? (
            <div className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-[13px]">
              <span className="font-medium">Review:</span>
              <button type="button" onClick={() => setOnlyMissed(false)} className={cn("rounded-lg px-2.5 py-1", !onlyMissed ? "bg-hover font-medium" : "text-muted")}>
                All
              </button>
              <button type="button" onClick={() => setOnlyMissed(true)} className={cn("rounded-lg px-2.5 py-1", onlyMissed ? "bg-hover font-medium" : "text-muted")}>
                Missed ({missedCards.length})
              </button>
            </div>
          ) : null}
        </Panel>
      ) : null}

      <ol className="space-y-4">
        {shown.map((q) => {
          number++;
          const a = answers[q.id];
          const set = (value: Answers[string]) => !submitted && setAnswers((prev) => ({ ...prev, [q.id]: value }));
          const right = submitted ? earned(q, a) === questionPoints(q) : null;
          return (
            <li key={q.id}>
              <Panel className={cn("p-5 sm:p-6", submitted && (right ? "border-green/40" : "border-red/40"))}>
                <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted">
                  <span className="font-semibold uppercase tracking-wide">{TEST_TYPE_LABEL[q.kind]}</span>
                  <span className="tabular">
                    {submitted && onlyMissed ? "" : `${number} of ${questions.length}`}
                  </span>
                </div>

                {q.kind === "matching" ? (
                  <MatchingQuestion q={q} picks={(a as Record<string, string>) ?? {}} submitted={submitted} onPick={(cardId, value) => set({ ...((a as Record<string, string>) ?? {}), [cardId]: value })} />
                ) : (
                  <>
                    <p className="whitespace-pre-wrap break-words text-[17px] font-medium leading-relaxed">{q.prompt}</p>
                    {q.kind === "true_false" ? (
                      <>
                        <div className="my-3 flex items-center gap-3 text-xs text-faint">
                          <span className="h-px flex-1 bg-line" />
                          matches
                          <span className="h-px flex-1 bg-line" />
                        </div>
                        <p className="whitespace-pre-wrap break-words text-[15px]">{q.shown}</p>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                          {[true, false].map((value) => (
                            <ChoiceButton key={String(value)} selected={a === value} correct={submitted ? value === q.isTrue : null} disabled={submitted} onClick={() => set(value)}>
                              {value ? "True" : "False"}
                            </ChoiceButton>
                          ))}
                        </div>
                        {submitted && !right ? <p className="mt-3 text-[13px] text-muted">The correct match is: <span className="font-medium text-fg">{q.answer}</span></p> : null}
                      </>
                    ) : q.kind === "multiple_choice" ? (
                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {q.options.map((option) => (
                          <ChoiceButton key={option} selected={a === option} correct={submitted ? option === q.answer : null} disabled={submitted} onClick={() => set(option)}>
                            {option}
                          </ChoiceButton>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-4">
                        <Input
                          value={typeof a === "string" ? a : ""}
                          onChange={(e) => set(e.target.value)}
                          readOnly={submitted}
                          placeholder="Type the answer"
                          aria-label={`Answer for question ${number}`}
                          autoComplete="off"
                          className={cn("h-11 text-[15px]", submitted && (right ? "border-green" : "border-red"))}
                        />
                        {submitted ? (
                          <p className="mt-2 text-[13px]">
                            {right ? (
                              <span className="text-green">{gradeTyped(String(a ?? ""), q.answer) === "typo" ? `Correct, with a small typo. Answer: ${q.answer}` : "Correct"}</span>
                            ) : (
                              <span className="text-muted">
                                Correct answer: <span className="font-medium text-fg">{q.answer}</span>
                              </span>
                            )}
                          </p>
                        ) : null}
                      </div>
                    )}
                  </>
                )}
              </Panel>
            </li>
          );
        })}
      </ol>

      {!submitted ? (
        <div className="mt-6 flex flex-col items-center gap-2">
          <Button variant="primary" size="lg" onClick={() => (unanswered > 0 ? setConfirmOpen(true) : submit())}>
            Submit test
          </Button>
          <p className="text-xs text-muted">{unanswered > 0 ? `${plural(unanswered, "question")} still unanswered` : "All questions answered"}</p>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Submit with unanswered questions?"
        description={`You haven't answered ${plural(unanswered, "question")}. They'll be marked wrong.`}
        confirmLabel="Submit anyway"
        onConfirm={submit}
      />
    </div>
  );
}

function ChoiceButton({ selected, correct, disabled, onClick, children }: { selected: boolean; correct: boolean | null; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-left text-[14px] transition-colors",
        correct === null && (selected ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong hover:bg-hover/50"),
        correct === true && "border-green bg-green-soft",
        correct === false && selected && "border-red bg-red-soft",
        correct === false && !selected && "border-line opacity-55",
      )}
    >
      {correct === true ? <Check className="size-4 shrink-0 text-green" /> : correct === false && selected ? <X className="size-4 shrink-0 text-red" /> : null}
      <span className="min-w-0 whitespace-pre-wrap break-words">{children}</span>
    </button>
  );
}

function MatchingQuestion({
  q,
  picks,
  submitted,
  onPick,
}: {
  q: Extract<TestQuestion, { kind: "matching" }>;
  picks: Record<string, string>;
  submitted: boolean;
  onPick: (cardId: string, value: string) => void;
}) {
  const letters = "ABCDEFGHIJ";
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <ol className="space-y-2.5">
        {q.items.map((item) => {
          const pick = picks[item.cardId] ?? "";
          const right = submitted ? pick === item.answer : null;
          return (
            <li key={item.cardId} className="flex items-start gap-2.5">
              <Select
                value={pick ? letters[q.options.indexOf(pick)] : ""}
                onChange={(e) => onPick(item.cardId, q.options[letters.indexOf(e.target.value)] ?? "")}
                disabled={submitted}
                aria-label={`Match for ${item.prompt}`}
                className={cn("w-[4.5rem] shrink-0", right === true && "[&_select]:border-green", right === false && "[&_select]:border-red")}
              >
                <option value="">–</option>
                {q.options.map((_, i) => (
                  <option key={i} value={letters[i]}>
                    {letters[i]}
                  </option>
                ))}
              </Select>
              <div className="min-w-0 pt-1.5">
                <p className="whitespace-pre-wrap break-words text-[14px] font-medium">{item.prompt}</p>
                {right === false ? (
                  <p className="mt-0.5 text-xs text-muted">
                    Answer: {letters[q.options.indexOf(item.answer)]}. {item.answer}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <ol className="space-y-2 rounded-xl bg-bg/60 p-3.5 text-[13.5px]">
        {q.options.map((option, i) => (
          <li key={i} className="flex gap-2">
            <span className="font-semibold text-accent-text">{letters[i]}.</span>
            <span className="min-w-0 whitespace-pre-wrap break-words">{option}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ScoreRing({ percent }: { percent: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const tone = percent >= 75 ? "var(--green)" : percent >= 50 ? "var(--amber)" : "var(--red)";
  return (
    <div className="relative grid size-24 shrink-0 place-items-center">
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--hover)" strokeWidth="7" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={tone} strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="tabular text-[22px] font-semibold">{percent}%</span>
    </div>
  );
}
