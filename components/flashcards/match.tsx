"use client";

import * as React from "react";
import { Puzzle, RotateCcw, Timer } from "lucide-react";
import { shuffle, type StudyCard } from "@/lib/study-modes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Mascot } from "@/components/ui/mascot";
import { Panel } from "@/components/ui/primitives";
import { StudyTopBar, readStore, useStudyClock, writeStore } from "./study-shell";

type Tile = { id: string; cardId: string; text: string; side: "front" | "back" };

const PAIRS = 6;
const PENALTY_MS = 1000;

function format(ms: number) {
  return (ms / 1000).toFixed(1);
}

/**
 * Match, like Quizlet's: tap a term and its definition to clear them. Six
 * pairs per game, a running clock, and a one-second penalty for a wrong
 * match. Best time is remembered on this device.
 */
export function MatchGame({ deck, cards }: { deck: { id: string; name: string }; cards: StudyCard[] }) {
  const bestKey = `northstar.match.${deck.id}`;
  const clock = useStudyClock(deck.id);
  const [tiles, setTiles] = React.useState<Tile[]>([]);
  const [cleared, setCleared] = React.useState<Set<string>>(new Set());
  const [selected, setSelected] = React.useState<string | null>(null);
  const [wrong, setWrong] = React.useState<string[]>([]);
  const [phase, setPhase] = React.useState<"ready" | "playing" | "done">("ready");
  const [startAt, setStartAt] = React.useState(0);
  const [penalty, setPenalty] = React.useState(0);
  const [now, setNow] = React.useState(0);
  const [finalMs, setFinalMs] = React.useState(0);
  const [best, setBest] = React.useState<number | null>(null);
  const [newBest, setNewBest] = React.useState(false);

  React.useEffect(() => {
    const saved = readStore<{ best?: number }>(bestKey);
    if (saved?.best) setBest(saved.best);
  }, [bestKey]);

  React.useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [phase]);

  function start() {
    const picked = shuffle(cards).slice(0, PAIRS);
    setTiles(
      shuffle(
        picked.flatMap((c) => [
          { id: `${c.id}-f`, cardId: c.id, text: c.front, side: "front" as const },
          { id: `${c.id}-b`, cardId: c.id, text: c.back, side: "back" as const },
        ]),
      ),
    );
    setCleared(new Set());
    setSelected(null);
    setWrong([]);
    setPenalty(0);
    setNewBest(false);
    const t = Date.now();
    setStartAt(t);
    setNow(t);
    clock.restart();
    setPhase("playing");
  }

  function pick(tile: Tile) {
    if (phase !== "playing" || cleared.has(tile.id) || wrong.length) return;
    if (!selected) return setSelected(tile.id);
    if (selected === tile.id) return setSelected(null);
    const first = tiles.find((t) => t.id === selected);
    if (!first) return setSelected(tile.id);
    clock.answered();
    if (first.cardId === tile.cardId && first.side !== tile.side) {
      const next = new Set(cleared).add(first.id).add(tile.id);
      setCleared(next);
      setSelected(null);
      if (next.size === tiles.length) finish(penalty);
    } else {
      setWrong([first.id, tile.id]);
      setPenalty((p) => p + PENALTY_MS);
      setSelected(null);
      window.setTimeout(() => setWrong([]), 450);
    }
  }

  function finish(extra: number) {
    const ms = Date.now() - startAt + extra;
    setFinalMs(ms);
    setPhase("done");
    clock.finish();
    if (best === null || ms < best) {
      setBest(ms);
      setNewBest(true);
      writeStore(bestKey, { best: ms });
      fireConfetti();
    }
  }

  const elapsed = phase === "playing" ? now - startAt + penalty : finalMs;

  return (
    <div className="mx-auto max-w-4xl">
      <StudyTopBar mode="Match" icon={<Puzzle />} deck={deck}>
        {phase !== "ready" ? (
          <span className="tabular inline-flex items-center gap-1.5 rounded-full bg-hover px-3 py-1 text-[14px] font-semibold">
            <Timer className="size-4 text-accent-text" />
            {format(elapsed)}s
          </span>
        ) : null}
      </StudyTopBar>

      {phase === "ready" ? (
        <Panel className="mx-auto max-w-md p-7 text-center">
          <Mascot mood="happy" className="mx-auto size-20" />
          <p className="mt-3 text-[19px] font-semibold tracking-tight">Ready to play?</p>
          <p className="mt-1 text-[13.5px] text-muted">Match all the terms with their definitions as fast as you can. Wrong matches add one second.</p>
          {best !== null ? <p className="mt-3 text-[13px] text-muted">Your best: <span className="font-semibold text-fg">{format(best)}s</span></p> : null}
          <Button variant="primary" size="lg" className="mt-6 w-full" onClick={start}>
            Start game
          </Button>
        </Panel>
      ) : phase === "playing" ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {tiles.map((tile) => {
            const gone = cleared.has(tile.id);
            const isSelected = selected === tile.id;
            const isWrong = wrong.includes(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={gone}
                onClick={() => pick(tile)}
                aria-pressed={isSelected}
                className={cn(
                  "flex min-h-[5.25rem] items-center justify-center rounded-2xl border-2 bg-surface p-2.5 text-center text-[13px] leading-snug shadow-sm transition-all duration-200 sm:min-h-28 sm:p-3 sm:text-[13.5px]",
                  gone && "pointer-events-none scale-90 opacity-0",
                  !gone && !isSelected && !isWrong && "border-line hover:border-line-strong hover:bg-hover/40",
                  isSelected && "border-accent bg-accent-soft",
                  isWrong && "animate-[shake_0.35s] border-red bg-red-soft",
                )}
              >
                <span className="line-clamp-6 whitespace-pre-wrap break-words">{tile.text}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <Panel className="mx-auto max-w-md p-7 text-center">
          <Mascot mood="happy" className="mx-auto size-20" />
          <p className="mt-3 text-[13px] font-medium uppercase tracking-wide text-muted">{newBest ? "New personal best!" : "Nice matching!"}</p>
          <p className="tabular mt-1 text-[40px] font-semibold tracking-tight">{format(finalMs)}s</p>
          {penalty > 0 ? <p className="text-[13px] text-muted">Includes {penalty / 1000}s of wrong-match penalties.</p> : null}
          {best !== null && !newBest ? <p className="mt-1 text-[13px] text-muted">Your best: {format(best)}s</p> : null}
          <Button variant="primary" size="lg" className="mt-6 w-full" onClick={start}>
            <RotateCcw className="size-4" />
            Play again
          </Button>
        </Panel>
      )}
    </div>
  );
}
