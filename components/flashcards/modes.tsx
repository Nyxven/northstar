"use client";

import * as React from "react";
import Link from "next/link";
import { BrainCircuit, ClipboardCheck, GalleryHorizontalEnd, GraduationCap, Puzzle } from "lucide-react";
import { cn } from "@/lib/utils";
import { readStore } from "./study-shell";

/** The row of study modes at the top of a set, like Quizlet's. */
export function ModeGrid({
  deckId,
  cardCount,
  due,
  planItemId,
  onFlashcards,
}: {
  deckId: string;
  cardCount: number;
  due: number;
  planItemId?: string;
  onFlashcards: () => void;
}) {
  const [mastered, setMastered] = React.useState<number | null>(null);
  const [best, setBest] = React.useState<number | null>(null);

  React.useEffect(() => {
    const learn = readStore<{ levels?: Record<string, number> }>(`northstar.learn.${deckId}`);
    if (learn?.levels) setMastered(Object.values(learn.levels).filter((l) => l === 2).length);
    const match = readStore<{ best?: number }>(`northstar.match.${deckId}`);
    if (match?.best) setBest(match.best);
  }, [deckId]);

  const plan = planItemId ? `?plan=${planItemId}` : "";
  const modes = [
    { key: "flashcards", label: "Flashcards", hint: "Flip through", icon: GalleryHorizontalEnd, onClick: onFlashcards },
    {
      key: "learn",
      label: "Learn",
      hint: mastered !== null ? `${Math.min(mastered, cardCount)} of ${cardCount} mastered` : "Adaptive rounds",
      icon: GraduationCap,
      href: `/flashcards/${deckId}/learn${plan}`,
    },
    { key: "test", label: "Test", hint: "Practice test", icon: ClipboardCheck, href: `/flashcards/${deckId}/test` },
    { key: "match", label: "Match", hint: best ? `Best ${(best / 1000).toFixed(1)}s` : "Beat the clock", icon: Puzzle, href: `/flashcards/${deckId}/match` },
    {
      key: "review",
      label: "Spaced review",
      hint: due > 0 ? `${due} due now` : "All caught up",
      icon: BrainCircuit,
      href: `/flashcards/${deckId}/study${plan}`,
    },
  ];

  const tile = "group flex items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 text-left transition-colors hover:border-accent/50 hover:bg-accent-soft/40";
  return (
    <nav aria-label="Study modes" className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
      {modes.map((m) => {
        const Icon = m.icon;
        const body = (
          <>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text transition-transform group-hover:scale-105">
              <Icon className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13.5px] font-semibold">{m.label}</span>
              <span className={cn("block truncate text-[11.5px]", m.key === "review" && due > 0 ? "font-medium text-accent-text" : "text-muted")}>{m.hint}</span>
            </span>
          </>
        );
        return m.href ? (
          <Link key={m.key} href={m.href} className={tile}>
            {body}
          </Link>
        ) : (
          <button key={m.key} type="button" onClick={m.onClick} className={tile}>
            {body}
          </button>
        );
      })}
    </nav>
  );
}
