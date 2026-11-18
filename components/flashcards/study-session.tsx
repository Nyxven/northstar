"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Shuffle } from "lucide-react";
import { finishFlashcardSession, reviewCard } from "@/lib/actions/flashcards";
import { completePlanItem } from "@/lib/actions/plans";
import { RATINGS, schedule, describeInterval, type Rating } from "@/lib/srs";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Mascot } from "@/components/ui/mascot";
import { Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type StudyCard = { id: string; front: string; back: string; intervalDays: number; ease: number; reps: number; lapses: number };

const RATING_STYLE: Record<Rating, string> = {
  again: "border-red/30 hover:bg-red-soft text-red",
  hard: "border-amber/30 hover:bg-amber-soft text-amber",
  good: "border-accent/30 hover:bg-accent-soft text-accent-text",
  easy: "border-green/30 hover:bg-green-soft text-green",
};

export function StudySession({
  deck,
  cards,
  mode,
  planItemId,
}: {
  deck: { id: string; name: string };
  cards: StudyCard[];
  mode: "due" | "all";
  planItemId?: string;
}) {
  const toast = useToast();
  const [queue, setQueue] = React.useState(cards);
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [counts, setCounts] = React.useState<Record<Rating, number>>({ again: 0, hard: 0, good: 0, easy: 0 });
  const [finished, setFinished] = React.useState(cards.length === 0);
  const startedAt = React.useRef(Date.now());
  const reviewed = React.useRef(0);
  const logged = React.useRef(false);

  const card = queue[index];

  const finish = React.useCallback(() => {
    setFinished(true);
    if (logged.current || reviewed.current === 0) return;
    logged.current = true;
    if (planItemId) void completePlanItem({ itemId: planItemId });
    const seconds = (Date.now() - startedAt.current) / 1000;
    void finishFlashcardSession({ deckId: deck.id, seconds, reviewed: reviewed.current }).then((result) => {
      if (!result.ok) return;
      if (result.data?.goalReached) {
        fireConfetti();
        toast.success("Daily study goal reached.");
      } else if (result.data?.streakExtended) {
        toast.success(`Streak: ${plural(result.data.streak, "day")}.`);
      }
    });
  }, [deck.id, toast, planItemId]);

  /* Save study time if the student leaves mid-session. */
  React.useEffect(() => {
    return () => {
      if (!logged.current && reviewed.current > 0) {
        logged.current = true;
        void finishFlashcardSession({ deckId: deck.id, seconds: (Date.now() - startedAt.current) / 1000, reviewed: reviewed.current });
      }
    };
  }, [deck.id]);

  const rate = React.useCallback(
    (rating: Rating) => {
      if (!card || !flipped) return;
      reviewed.current += 1;
      setCounts((c) => ({ ...c, [rating]: c[rating] + 1 }));
      void reviewCard({ cardId: card.id, rating }).then((result) => {
        if (!result.ok) toast.error(result.error);
      });
      const next = [...queue];
      /* "Again" puts the card back a few places later in this same session. */
      if (rating === "again") next.splice(Math.min(next.length, index + 4), 0, { ...card, reps: 0 });
      setQueue(next);
      setFlipped(false);
      if (index + 1 >= next.length) {
        if (rating !== "again") fireConfetti();
        finish();
      } else setIndex(index + 1);
    },
    [card, flipped, queue, index, toast, finish],
  );

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished || (e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate(RATINGS[Number(e.key) - 1]?.value ?? "good");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, flipped, rate]);

  if (finished) {
    const total = counts.again + counts.hard + counts.good + counts.easy;
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <Mascot mood={total === 0 ? "idle" : "happy"} className="mx-auto size-20" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{total === 0 ? "Nothing due right now" : "Session complete"}</h1>
        <p className="mt-2 text-sm text-muted">
          {total === 0
            ? "Every card in this deck is scheduled for later. You can still practise all of them."
            : `You reviewed ${plural(total, "card")}. Cards you marked hard come back sooner.`}
        </p>
        {total > 0 ? (
          <div className="mx-auto mt-6 grid max-w-xs grid-cols-4 gap-2">
            {RATINGS.map((r) => (
              <div key={r.value} className="rounded-xl border border-line bg-surface py-2.5">
                <p className="text-lg font-semibold">{counts[r.value]}</p>
                <p className="text-[11px] text-muted">{r.label}</p>
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-8 flex justify-center gap-2">
          <Link href={`/flashcards/${deck.id}`} className={buttonClass("secondary")}>
            Back to deck
          </Link>
          {/* A full navigation always starts a fresh session, even from mode=all. */}
          <a href={`/flashcards/${deck.id}/study?mode=all`} className={buttonClass("primary")}>
            <RotateCcw className="size-4" />
            Practise all cards
          </a>
        </div>
      </div>
    );
  }

  if (!card) return null;
  const preview = (rating: Rating) => describeInterval(schedule(card, rating).intervalDays);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-3">
        <Link href={`/flashcards/${deck.id}`} className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg" onClick={() => reviewed.current > 0 && finish()}>
          <ArrowLeft className="size-3.5" />
          {deck.name}
        </Link>
        <div className="flex-1" />
        <span className="tabular text-xs text-muted">
          {index + 1} / {queue.length}
        </span>
        {mode === "all" ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Shuffle remaining cards"
            onClick={() => {
              const rest = queue.slice(index + 1).sort(() => Math.random() - 0.5);
              setQueue([...queue.slice(0, index + 1), ...rest]);
            }}
          >
            <Shuffle className="size-4" />
          </Button>
        ) : null}
      </div>
      <Progress value={(index / queue.length) * 100} className="mb-6" label="Session progress" />

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="flip-scene block w-full text-left"
        aria-label={flipped ? "Card answer. Press to show the question." : "Card question. Press to show the answer."}
      >
        <div className="flip-card relative h-[min(52dvh,22rem)]" data-flipped={flipped}>
          <div className="flip-face absolute inset-0 flex flex-col rounded-3xl border border-line bg-surface p-6 shadow-pop sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-faint">Question</p>
            <div className="flex flex-1 items-center justify-center overflow-y-auto">
              <p className="whitespace-pre-wrap text-center text-xl font-medium leading-relaxed sm:text-2xl">{card.front}</p>
            </div>
            <p className="text-center text-xs text-faint">Tap or press Space to reveal</p>
          </div>
          <div className="flip-face flip-back absolute inset-0 flex flex-col rounded-3xl border border-accent/30 bg-raised p-6 shadow-pop sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-accent-text">Answer</p>
            <div className="flex flex-1 items-center justify-center overflow-y-auto">
              <p className="whitespace-pre-wrap text-center text-lg leading-relaxed sm:text-xl">{card.back}</p>
            </div>
            <p className="line-clamp-1 text-center text-xs text-faint">{card.front}</p>
          </div>
        </div>
      </button>

      <div className={cn("mt-6 transition-opacity duration-200", flipped ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!flipped}>
        <p className="mb-2.5 text-center text-xs text-muted">How well did you remember it?</p>
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r, i) => (
            <button
              key={r.value}
              type="button"
              onClick={() => rate(r.value)}
              tabIndex={flipped ? 0 : -1}
              title={`${r.hint} (key ${i + 1})`}
              className={cn("flex flex-col items-center rounded-xl border bg-surface py-2.5 transition-colors duration-200", RATING_STYLE[r.value])}
            >
              <span className="text-sm font-semibold">{r.label}</span>
              <span className="text-[11px] opacity-70">{preview(r.value)}</span>
            </button>
          ))}
        </div>
      </div>
      {!flipped ? (
        <div className="mt-6 flex justify-center">
          <Button variant="primary" size="lg" onClick={() => setFlipped(true)} className="min-w-48">
            Show answer
          </Button>
        </div>
      ) : null}
    </div>
  );
}
