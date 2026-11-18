"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  GraduationCap,
  Maximize2,
  Minimize2,
  Pencil,
  RotateCcw,
  Shuffle,
  Undo2,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";
import { finishFlashcardSession } from "@/lib/actions/flashcards";
import { completePlanItem } from "@/lib/actions/plans";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Mascot } from "@/components/ui/mascot";
import { useToast } from "@/components/ui/toast";

export type ViewerCard = { id: string; front: string; back: string };
export type ViewerHandle = { show: (id: string) => void };

type Mark = "know" | "learning";
type Prefs = { shuffle: boolean; answerFirst: boolean; track: boolean };

const PREFS_KEY = "northstar.flashcards.viewer";
const DEFAULT_PREFS: Prefs = { shuffle: false, answerFirst: false, track: false };
/** How far a card has to be dragged (px) before letting go counts as a swipe. */
const SWIPE = 70;
/** finishFlashcardSession ignores anything shorter, so the viewer keeps counting until then. */
const MIN_LOGGED_SECONDS = 45;
const IGNORE_KEYS_IN = "input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu']";

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Short terms read big, like a real flashcard; long answers shrink to stay readable. */
function textSize(text: string) {
  const n = text.length;
  if (n <= 28) return "text-2xl font-semibold leading-snug sm:text-[2rem]";
  if (n <= 90) return "text-xl font-medium leading-snug sm:text-2xl";
  if (n <= 240) return "text-lg leading-relaxed sm:text-xl";
  return "text-[15px] leading-relaxed sm:text-base";
}

function loadPrefs(): Prefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

/**
 * Flip-through flashcards for a whole deck: click or Space flips, arrows or swipes move,
 * with shuffle, answer-first and an optional "know / still learning" sorting mode.
 * Purely a practice view: spaced-repetition scheduling stays in the Study session.
 */
export function FlashcardViewer({
  ref,
  deckId,
  cards,
  onEdit,
  onCurrentChange,
  planItemId,
}: {
  ref?: React.Ref<ViewerHandle>;
  deckId: string;
  cards: ViewerCard[];
  onEdit?: (id: string) => void;
  onCurrentChange?: (id: string | null) => void;
  /** Opened from a study plan: going through the whole deck ticks the activity off. */
  planItemId?: string;
}) {
  const toast = useToast();
  const ids = React.useMemo(() => cards.map((c) => c.id), [cards]);
  const byId = React.useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const idsKey = ids.join(",");

  const [prefs, setPrefs] = React.useState<Prefs>(DEFAULT_PREFS);
  const [order, setOrder] = React.useState<string[]>(ids);
  const [pos, setPos] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [dir, setDir] = React.useState<1 | -1 | 0>(0);
  const [round, setRound] = React.useState(1);
  /* Tracking mode: marks for this round, the order they were made in, and every card known so far. */
  const [marks, setMarks] = React.useState<Record<string, Mark>>({});
  const [history, setHistory] = React.useState<string[]>([]);
  const [known, setKnown] = React.useState<ReadonlySet<string>>(() => new Set());
  const [dragX, setDragX] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [full, setFull] = React.useState(false);
  const [support, setSupport] = React.useState({ speech: false, fullscreen: false });

  const rootRef = React.useRef<HTMLElement>(null);
  const touch = React.useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null);
  /* Browsers may send a click right after a swipe ends; ignore it so a swipe never also flips. */
  const ignoreClicksUntil = React.useRef(0);
  const seen = React.useRef(new Set<string>());
  const startedAt = React.useRef<number | null>(null);
  const planDone = React.useRef(false);

  /* Cards added, edited or deleted from the list below: keep the same card in view. */
  const [prevKey, setPrevKey] = React.useState(idsKey);
  if (prevKey !== idsKey) {
    setPrevKey(idsKey);
    const present = new Set(ids);
    const nextOrder = [...order.filter((id) => present.has(id)), ...ids.filter((id) => !order.includes(id))];
    const currentId = order[pos];
    const at = currentId ? nextOrder.indexOf(currentId) : -1;
    setOrder(nextOrder);
    setHistory(history.filter((id) => present.has(id)));
    setPos(at >= 0 ? at : Math.min(pos, nextOrder.length));
  }

  const total = order.length;
  const atEnd = pos >= total;
  const card = atEnd ? null : (byId.get(order[pos] ?? "") ?? null);

  /* Preferences live in this browser only; applied after mount so server and client render the same first. */
  React.useEffect(() => {
    const saved = loadPrefs();
    setPrefs(saved);
    if (saved.shuffle) setOrder((o) => shuffled(o));
    setSupport({ speech: "speechSynthesis" in window, fullscreen: Boolean(document.fullscreenEnabled) });
  }, []);

  React.useEffect(() => {
    onCurrentChange?.(card?.id ?? null);
  }, [card?.id, onCurrentChange]);

  React.useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function savePrefs(next: Prefs) {
    setPrefs(next);
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      /* Private mode or blocked storage: the setting just won't be remembered. */
    }
  }

  function markSeen(id: string) {
    startedAt.current ??= Date.now();
    seen.current.add(id);
  }

  /* Counts toward study time and streaks, like a Study session. The server ignores very short sessions. */
  const logSession = React.useCallback(
    (quiet = false) => {
      const reviewed = seen.current.size;
      if (reviewed === 0 || startedAt.current === null) return;
      const seconds = (Date.now() - startedAt.current) / 1000;
      /* Short rounds keep adding up until they count, instead of each being dropped on its own. */
      if (!quiet && seconds < MIN_LOGGED_SECONDS) return;
      seen.current = new Set();
      startedAt.current = null;
      void finishFlashcardSession({ deckId, seconds, reviewed }).then((result) => {
        if (quiet || !result.ok) return;
        if (result.data?.goalReached) {
          fireConfetti();
          toast.success("Daily study goal reached.");
        } else if (result.data?.streakExtended) {
          toast.success(`Streak: ${plural(result.data.streak, "day")}.`);
        }
      });
    },
    [deckId, toast],
  );

  React.useEffect(() => () => logSession(true), [logSession]);

  React.useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function go(next: number, direction: 1 | -1) {
    setDir(direction);
    setFlipped(false);
    setDragX(0);
    setPos(next);
    if (next >= total && pos < total) {
      logSession();
      if (planItemId && !planDone.current) {
        planDone.current = true;
        void completePlanItem({ itemId: planItemId });
      }
    }
  }

  function flip() {
    if (!card) return;
    if (!flipped) markSeen(card.id);
    setFlipped(!flipped);
  }

  function next() {
    if (atEnd) return setDragX(0);
    go(pos + 1, 1);
  }

  function prev() {
    if (pos === 0) return setDragX(0);
    go(pos - 1, -1);
  }

  function mark(value: Mark) {
    if (!card) return setDragX(0);
    markSeen(card.id);
    const nextKnown = new Set(known);
    if (value === "know") nextKnown.add(card.id);
    else nextKnown.delete(card.id);
    setMarks({ ...marks, [card.id]: value });
    setHistory([...history, card.id]);
    setKnown(nextKnown);
    go(pos + 1, 1);
    if (pos + 1 >= total && ids.every((id) => nextKnown.has(id))) fireConfetti();
  }

  function undo() {
    const last = history[history.length - 1];
    if (!last) return;
    const rest = { ...marks };
    if (rest[last] === "know") {
      const nextKnown = new Set(known);
      nextKnown.delete(last);
      setKnown(nextKnown);
    }
    delete rest[last];
    setMarks(rest);
    setHistory(history.slice(0, -1));
    go(pos - 1, -1);
  }

  function startRound(roundIds: string[], nextRound: number, shuffle = prefs.shuffle) {
    setOrder(shuffle ? shuffled(roundIds) : roundIds);
    setPos(0);
    setDir(1);
    setFlipped(false);
    setDragX(0);
    setMarks({});
    setHistory([]);
    setRound(nextRound);
  }

  function restart(track = prefs.track) {
    setKnown(new Set());
    startRound(ids, 1);
    if (track !== prefs.track) savePrefs({ ...prefs, track });
  }

  function toggleShuffle() {
    const shuffle = !prefs.shuffle;
    savePrefs({ ...prefs, shuffle });
    /* Cards already seen stay put; only what is still ahead is reordered. */
    const done = order.slice(0, pos + 1);
    const ahead = ids.filter((id) => order.includes(id) && !done.includes(id));
    setOrder([...done, ...(shuffle ? shuffled(ahead) : ahead)]);
  }

  React.useImperativeHandle(ref, () => ({
    show(id: string) {
      if (!byId.has(id)) return;
      const at = order.indexOf(id);
      if (!prefs.track && at >= 0) {
        if (at !== pos) go(at, at > pos ? 1 : -1);
      } else {
        /* Bring the card to the current spot. In tracking mode it is un-sorted so it can be sorted again. */
        const wasMarked = marks[id];
        const nextHistory = history.filter((h) => h !== id);
        const spot = prefs.track ? nextHistory.length : Math.min(pos, total);
        const rest = order.filter((o) => o !== id);
        setOrder([...rest.slice(0, spot), id, ...rest.slice(spot)]);
        if (wasMarked) {
          const nextMarks = { ...marks };
          delete nextMarks[id];
          setMarks(nextMarks);
          setHistory(nextHistory);
          if (wasMarked === "know") {
            const nextKnown = new Set(known);
            nextKnown.delete(id);
            setKnown(nextKnown);
          }
        }
        setDir(1);
        setFlipped(false);
        setDragX(0);
        setPos(spot);
      }
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
  }));

  /* Keyboard: Space flips, arrows move (or sort, when tracking), Ctrl+Z undoes a sort. */
  const keys = React.useRef({ flip, next, prev, mark, undo });
  keys.current = { flip, next, prev, mark, undo };
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.metaKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest(IGNORE_KEYS_IN)) return;
      const box = rootRef.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
      const k = keys.current;
      if (e.ctrlKey) {
        if (e.key.toLowerCase() === "z" && prefs.track) {
          e.preventDefault();
          k.undo();
        }
        return;
      }
      if (e.key === " " || e.key === "Enter") {
        if (target?.closest("button, a, summary")) return;
        e.preventDefault();
        k.flip();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (prefs.track) k.mark("know");
        else k.next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (prefs.track) k.mark("learning");
        else k.prev();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prefs.track]);

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    if (!t) return;
    touch.current = { x: t.clientX, y: t.clientY, horizontal: null };
  }

  function onTouchMove(e: React.TouchEvent) {
    const start = touch.current;
    const t = e.touches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (start.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) start.horizontal = Math.abs(dx) > Math.abs(dy);
    if (start.horizontal) {
      setDragging(true);
      setDragX(dx);
    }
  }

  function onTouchEnd() {
    const start = touch.current;
    touch.current = null;
    setDragging(false);
    if (!start?.horizontal) return;
    ignoreClicksUntil.current = Date.now() + 400;
    if (Math.abs(dragX) < SWIPE) return setDragX(0);
    if (prefs.track) mark(dragX > 0 ? "know" : "learning");
    else if (dragX < 0) next();
    else prev();
  }

  function speak(text: string) {
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    } catch {
      /* Speech is a nice-to-have. */
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void rootRef.current?.requestFullscreen().catch(() => {});
  }

  const frontLabel = prefs.answerFirst ? "Answer" : "Question";
  const backLabel = prefs.answerFirst ? "Question" : "Answer";
  const frontText = card ? (prefs.answerFirst ? card.back : card.front) : "";
  const backText = card ? (prefs.answerFirst ? card.front : card.back) : "";
  const roundLearning = history.filter((id) => marks[id] === "learning").length;
  const roundKnow = history.length - roundLearning;
  const knownCount = ids.filter((id) => known.has(id)).length;
  const height = full ? "h-[min(68dvh,34rem)]" : "h-[clamp(15rem,46dvh,23rem)]";

  return (
    <section
      ref={rootRef}
      aria-label="Flashcards"
      className={cn("mb-8", dragging && "overflow-x-clip", full && "flex flex-col justify-center overflow-y-auto bg-bg px-4 py-6 sm:px-10")}
    >
      <div className={cn("mx-auto w-full", full ? "max-w-4xl" : "max-w-3xl")}>
        <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div>
            {prefs.track ? (
              <span className="tabular inline-flex items-center gap-1.5 rounded-full border border-amber/30 bg-amber-soft px-2.5 py-0.5 text-[12px] font-semibold text-amber">
                {roundLearning}
                <span className="hidden font-medium sm:inline">Still learning</span>
                <span className="sr-only sm:hidden">still learning</span>
              </span>
            ) : null}
          </div>
          <p className="tabular text-[13px] font-medium text-muted">
            {atEnd ? (prefs.track ? `Round ${round} done` : "All done") : `${pos + 1} / ${total}`}
          </p>
          <div className="flex justify-end">
            {prefs.track ? (
              <span className="tabular inline-flex items-center gap-1.5 rounded-full border border-green/30 bg-green-soft px-2.5 py-0.5 text-[12px] font-semibold text-green">
                <span className="hidden font-medium sm:inline">Know</span>
                <span className="sr-only sm:hidden">know</span>
                {roundKnow}
              </span>
            ) : null}
          </div>
        </div>

        {card ? (
          <div key={`${round}:${card.id}:${pos}`} className={cn("relative", dir === 1 && "card-in-next", dir === -1 && "card-in-prev")}>
            <div
              className={cn("relative touch-pan-y", !dragging && "transition-transform duration-200")}
              style={dragX ? { transform: `translateX(${dragX}px) rotate(${dragX / 24}deg)` } : undefined}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onTouchCancel={() => {
                touch.current = null;
                setDragging(false);
                setDragX(0);
              }}
            >
              <div
                role="button"
                tabIndex={0}
                aria-label={flipped ? `Showing the ${backLabel.toLowerCase()}. Flip back` : `Showing the ${frontLabel.toLowerCase()}. Flip card`}
                onClick={() => {
                  if (Date.now() < ignoreClicksUntil.current) return;
                  flip();
                }}
                className="flip-scene block cursor-pointer select-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <div className={cn("flip-card relative", height)} data-flipped={flipped}>
                  <CardFace label={frontLabel} text={frontText} hint />
                  <CardFace label={backLabel} text={backText} back />
                </div>
              </div>

              <div className="absolute right-2.5 top-2.5 flex gap-0.5 sm:right-3.5 sm:top-3.5">
                {support.speech ? (
                  <FaceButton icon={Volume2} label="Read aloud" onClick={() => speak(flipped ? backText : frontText)} />
                ) : null}
                {onEdit ? <FaceButton icon={Pencil} label="Edit card" onClick={() => onEdit(card.id)} /> : null}
              </div>

              {prefs.track && dragX !== 0 ? (
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 grid place-items-center rounded-3xl border-2 backdrop-blur-[1px]",
                    dragX > 0 ? "border-green bg-green-soft text-green" : "border-amber bg-amber-soft text-amber",
                  )}
                  style={{ opacity: Math.min(1, Math.abs(dragX) / SWIPE) }}
                >
                  <span className="rounded-full bg-surface/90 px-4 py-1.5 text-base font-semibold">{dragX > 0 ? "Know" : "Still learning"}</span>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "card-in-next flex flex-col items-center justify-center rounded-3xl border border-line bg-surface px-5 py-7 text-center shadow-pop",
              full ? "min-h-[min(68dvh,34rem)]" : "min-h-[clamp(15rem,46dvh,23rem)]",
            )}
          >
            {prefs.track ? (
              <TrackedSummary
                round={round}
                total={ids.length}
                knownCount={knownCount}
                onKeepGoing={() => startRound(ids.filter((id) => !known.has(id)), round + 1)}
                onRestart={() => restart()}
                deckId={deckId}
              />
            ) : (
              <>
                <Mascot mood="happy" className="size-16 sm:size-20" />
                <h3 className="mt-3 text-lg font-semibold tracking-tight sm:text-xl">You went through every card</h3>
                <p className="mt-1 max-w-sm text-[13px] text-muted">
                  Go again, or turn on tracking to sort cards into &ldquo;know&rdquo; and &ldquo;still learning&rdquo; and focus on the tricky ones.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Button variant="primary" onClick={() => restart()}>
                    <RotateCcw className="size-4" />
                    Restart
                  </Button>
                  <Button variant="secondary" onClick={() => restart(true)}>
                    <Check className="size-4" />
                    Track progress
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-hover" aria-hidden="true">
          <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${total ? (Math.min(pos, total) / total) * 100 : 0}%` }} />
        </div>

        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.track}
              onClick={() => restart(!prefs.track)}
              title="Sort cards into know and still learning. Restarts the deck."
              className="inline-flex items-center gap-2 rounded-lg py-1 text-[13px] text-muted transition-colors hover:text-fg"
            >
              <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200", prefs.track ? "bg-accent" : "bg-line-strong")}>
                <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-200", prefs.track && "translate-x-4")} />
              </span>
              <span className="sm:hidden">Track</span>
              <span className="hidden sm:inline">Track progress</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {prefs.track ? (
              <>
                <button
                  type="button"
                  onClick={() => mark("learning")}
                  disabled={atEnd}
                  aria-label="Still learning"
                  title="Still learning (←)"
                  className="grid size-11 place-items-center rounded-full border border-amber/40 text-amber transition-colors hover:bg-amber-soft disabled:opacity-40"
                >
                  <X className="size-5" />
                </button>
                <Button variant="ghost" size="icon" onClick={undo} disabled={history.length === 0} aria-label="Undo" title="Undo (Ctrl+Z)">
                  <Undo2 className="size-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => mark("know")}
                  disabled={atEnd}
                  aria-label="Know"
                  title="Know (→)"
                  className="grid size-11 place-items-center rounded-full border border-green/40 text-green transition-colors hover:bg-green-soft disabled:opacity-40"
                >
                  <Check className="size-5" />
                </button>
              </>
            ) : (
              <>
                <Button variant="secondary" size="icon" className="size-11 rounded-full" onClick={prev} disabled={pos === 0} aria-label="Previous card" title="Previous (←)">
                  <ArrowLeft className="size-5" />
                </Button>
                <Button variant="secondary" size="icon" className="size-11 rounded-full" onClick={next} disabled={atEnd} aria-label="Next card" title="Next (→)">
                  <ArrowRight className="size-5" />
                </Button>
              </>
            )}
          </div>

          <div className="flex justify-end gap-0.5">
            <ToggleIcon
              icon={ArrowLeftRight}
              label="Show answers first"
              pressed={prefs.answerFirst}
              onClick={() => savePrefs({ ...prefs, answerFirst: !prefs.answerFirst })}
            />
            <ToggleIcon icon={Shuffle} label="Shuffle" pressed={prefs.shuffle} onClick={toggleShuffle} />
            {support.fullscreen ? (
              <ToggleIcon icon={full ? Minimize2 : Maximize2} label={full ? "Exit full screen" : "Full screen"} pressed={false} onClick={toggleFullscreen} />
            ) : null}
          </div>
        </div>

        <p className="mt-3 hidden text-center text-[11px] text-faint sm:block">
          <Kbd>Space</Kbd> flip
          {prefs.track ? (
            <>
              {" · "}
              <Kbd>←</Kbd> still learning · <Kbd>→</Kbd> know · <Kbd>Ctrl Z</Kbd> undo
            </>
          ) : (
            <>
              {" · "}
              <Kbd>←</Kbd> <Kbd>→</Kbd> previous and next
            </>
          )}
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {card ? `${flipped ? backLabel : frontLabel}: ${flipped ? backText : frontText}` : ""}
      </p>
    </section>
  );
}

function CardFace({ label, text, back, hint }: { label: string; text: string; back?: boolean; hint?: boolean }) {
  return (
    <div
      className={cn(
        "flip-face absolute inset-0 flex flex-col rounded-3xl border p-5 shadow-pop sm:p-7",
        back ? "flip-back border-accent/30 bg-raised" : "border-line bg-surface",
      )}
    >
      <p className={cn("text-[11px] font-semibold uppercase tracking-[0.14em]", back ? "text-accent-text" : "text-faint")}>{label}</p>
      <div className="flex min-h-0 flex-1 overflow-y-auto py-3">
        <p className={cn("m-auto max-w-full whitespace-pre-wrap break-words text-center", textSize(text))}>{text}</p>
      </div>
      {hint ? <p className="text-center text-[11px] text-faint">Tap to flip</p> : null}
    </div>
  );
}

function FaceButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-lg text-faint transition-colors hover:bg-hover hover:text-fg"
    >
      <Icon className="size-4" />
    </button>
  );
}

function ToggleIcon({ icon: Icon, label, pressed, onClick }: { icon: LucideIcon; label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-[10px] transition-colors duration-200",
        pressed ? "bg-accent-soft text-accent-text" : "text-muted hover:bg-hover hover:text-fg",
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-line bg-surface px-1 py-px font-sans text-[10px] text-muted">{children}</kbd>;
}

function TrackedSummary({
  round,
  total,
  knownCount,
  onKeepGoing,
  onRestart,
  deckId,
}: {
  round: number;
  total: number;
  knownCount: number;
  onKeepGoing: () => void;
  onRestart: () => void;
  deckId: string;
}) {
  const learning = total - knownCount;
  const allKnown = learning === 0;
  return (
    <>
      <Mascot mood={allKnown ? "happy" : "idle"} className="size-16 sm:size-20" />
      <h3 className="mt-3 text-lg font-semibold tracking-tight sm:text-xl">{allKnown ? "You know every card!" : `Round ${round} done`}</h3>
      <p className="mt-1 max-w-sm text-[13px] text-muted">
        {allKnown
          ? `All ${plural(total, "card")} are in your Know pile. Spaced repetition will keep them fresh.`
          : `You know ${knownCount} of ${total}. ${plural(learning, "card")} still ${learning === 1 ? "needs" : "need"} practice.`}
      </p>
      <div className="mt-4 flex h-2 w-full max-w-xs overflow-hidden rounded-full bg-hover" aria-hidden="true">
        <div className="bg-green transition-[width] duration-500" style={{ width: `${(knownCount / Math.max(1, total)) * 100}%` }} />
        <div className="bg-amber/70 transition-[width] duration-500" style={{ width: `${(learning / Math.max(1, total)) * 100}%` }} />
      </div>
      <div className="mt-2 flex gap-4 text-[12px] font-medium">
        <span className="text-green">Know {knownCount}</span>
        <span className="text-amber">Still learning {learning}</span>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {allKnown ? (
          <>
            <Link href={`/flashcards/${deckId}/study`} className={buttonClass("primary")}>
              <GraduationCap className="size-4" />
              Study with spaced repetition
            </Link>
            <Button variant="secondary" onClick={onRestart}>
              <RotateCcw className="size-4" />
              Restart
            </Button>
          </>
        ) : (
          <>
            <Button variant="primary" onClick={onKeepGoing}>
              Keep reviewing {plural(learning, "card")}
            </Button>
            <Button variant="secondary" onClick={onRestart}>
              <RotateCcw className="size-4" />
              Restart
            </Button>
          </>
        )}
      </div>
    </>
  );
}
