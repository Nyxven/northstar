"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Camera, Download, LocateFixed, MoreHorizontal, Pause, Play, Plus, RotateCcw, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { deleteWhiteboard } from "@/lib/actions/whiteboards";
import { cn } from "@/lib/utils";
import { parseBoard, speakable, splitSpeech, type BoardSection } from "@/lib/whiteboard";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Mascot, type MascotMood } from "@/components/ui/mascot";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { AskBar } from "./ask-bar";
import { BoardItemView, writeDuration } from "./items";
import { RichText } from "./math";

export type BoardData = { id: string; title: string; sections: BoardSection[] };
type LiveSection = BoardSection & { streaming?: boolean; error?: string };
/** The item being written now. `it: -1` means the step has started but nothing is written yet. */
type Cursor = { s: number; st: number; it: number };
/** What Lumi is saying: the step's sentences and the one being spoken. `id` changes with each step. */
type Speech = { id: number; parts: string[]; at: number };

/*
 * From the lg breakpoint Lumi's speech bubble sits in a column on the right. The board
 * and the ask bar move left only as far as needed to keep clear of it:
 * padding = max(0, 2 × 18.5rem + 50rem − 100vw), where 50rem is the board's width.
 */
const CLEAR_RAIL = "lg:pr-[max(0px,calc(87rem_-_100vw))]";
const CLEAR_RAIL_BAR = "lg:pr-[calc(1.25rem_+_max(0px,calc(87rem_-_100vw)))]";

const SOUND_KEY = "northstar.whiteboard.sound";

let chosenVoice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (chosenVoice) return chosenVoice;
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  for (const pattern of [/natural/i, /neural/i, /google us english/i, /samantha/i, /aria|jenny|ava|emma/i]) {
    const match = english.find((v) => pattern.test(v.name));
    if (match) return (chosenVoice = match);
  }
  chosenVoice = english.find((v) => /en[-_]us/i.test(v.lang)) ?? english[0] ?? null;
  return chosenVoice;
}

function hasHeading(section: BoardSection) {
  return section.steps.some((step) => step.write.some((item) => item.t === "heading"));
}

/**
 * The whiteboard: Lumi writes each step while saying it out loud. Steps stream in
 * from the AI and are drawn as soon as they arrive. Saved boards open fully drawn
 * and can be replayed.
 */
export function Board({
  initial,
  ask: initialAsk,
  planItemId,
  fontClass,
  onClose,
}: {
  initial?: BoardData;
  ask?: { question: string; image: string | null };
  planItemId?: string;
  fontClass: string;
  onClose?: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [sections, setSections] = React.useState<LiveSection[]>(initial?.sections ?? []);
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [cursor, setCursor] = React.useState<Cursor | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [sound, setSound] = React.useState(true);
  const [follow, setFollow] = React.useState(true);
  const [speech, setSpeech] = React.useState<Speech | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  /* Rendered into <body>: the page wrapper keeps a transform, which would pin a fixed overlay inside it. */
  const [host, setHost] = React.useState<HTMLElement | null>(null);

  const sectionsRef = React.useRef<LiveSection[]>(sections);
  const boardIdRef = React.useRef<string | null>(initial?.id ?? null);
  const runRef = React.useRef(0);
  const pausedRef = React.useRef(false);
  const soundRef = React.useRef(true);
  const busyRef = React.useRef(false);
  const waiters = React.useRef<(() => void)[]>([]);
  const abortRef = React.useRef<AbortController | null>(null);
  const planRef = React.useRef(planItemId ?? null);
  const lastAsk = React.useRef<{ question: string; image: string | null } | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const mounted = React.useRef(false);
  const asked = React.useRef(false);
  const speechId = React.useRef(0);

  function commit(next: LiveSection[]) {
    sectionsRef.current = next;
    setSections(next);
    const pending = waiters.current;
    waiters.current = [];
    pending.forEach((resolve) => resolve());
  }

  /** Waits `ms` of unpaused time; ends early if this playback was replaced. */
  const wait = React.useCallback(
    (ms: number, token: number) =>
      new Promise<void>((resolve) => {
        let left = ms;
        let last = performance.now();
        const tick = () => {
          if (token !== runRef.current) return resolve();
          const now = performance.now();
          if (!pausedRef.current) left -= now - last;
          last = now;
          if (left <= 0) resolve();
          else window.setTimeout(tick, 40);
        };
        tick();
      }),
    [],
  );

  const waitForMore = (token: number) =>
    new Promise<void>((resolve) => {
      waiters.current.push(resolve);
      const check = () => {
        if (token !== runRef.current) resolve();
        else if (waiters.current.includes(resolve)) window.setTimeout(check, 250);
      };
      window.setTimeout(check, 250);
    });

  /** Says a step one sentence at a time, moving the speech bubble along with it. */
  async function speak(text: string, token: number) {
    const parts = splitSpeech(text);
    if (parts.length === 0) return setSpeech(null);
    const id = ++speechId.current;
    for (const [at, part] of parts.entries()) {
      if (token !== runRef.current) return;
      setSpeech({ id, parts, at });
      /* Holds here while paused, so the next sentence doesn't start under a paused board. */
      await wait(1, token);
      if (token !== runRef.current) return;
      await speakSentence(part, token);
    }
  }

  function speakSentence(text: string, token: number): Promise<void> {
    const words = text.split(/\s+/).filter(Boolean).length;
    const estimate = words * 380 + 500;
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    /* Muted: give roughly the time it takes to read the sentence. */
    if (!soundRef.current || !synth || !text) return wait(Math.min(estimate, 8000) * 0.8, token);
    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const utterance = new SpeechSynthesisUtterance(speakable(text));
      const voice = pickVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = 1.03;
      utterance.pitch = 1.05;
      utterance.onend = finish;
      utterance.onerror = finish;
      synth.speak(utterance);
      /* Some browsers never report the end of speech; don't wait forever. */
      void wait(estimate * 2 + 3000, token).then(finish);
    });
  }

  async function run(from: { s: number; st: number }) {
    const token = ++runRef.current;
    window.speechSynthesis?.cancel();
    pausedRef.current = false;
    setPaused(false);
    setPlaying(true);
    let { s, st } = from;
    while (token === runRef.current) {
      const section = sectionsRef.current[s];
      if (!section) break;
      const step = section.steps[st];
      if (!step) {
        if (section.streaming) {
          setCursor({ s, st, it: -1 });
          await waitForMore(token);
          continue;
        }
        if (s + 1 < sectionsRef.current.length) {
          s += 1;
          st = 0;
          continue;
        }
        break;
      }
      setCursor({ s, st, it: -1 });
      const talking = speak(step.say, token);
      for (const [it, item] of step.write.entries()) {
        setCursor({ s, st, it });
        await wait(writeDuration(item) + 140, token);
        if (token !== runRef.current) return;
      }
      await talking;
      if (token !== runRef.current) return;
      await wait(250, token);
      st += 1;
    }
    if (token === runRef.current) {
      setCursor(null);
      setPlaying(false);
      setSpeech(null);
    }
  }

  function stopPlayback() {
    runRef.current++;
    window.speechSynthesis?.cancel();
    pausedRef.current = false;
    setPaused(false);
    setPlaying(false);
    setCursor(null);
    setSpeech(null);
  }

  function togglePause() {
    if (!playing) return;
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (next) window.speechSynthesis?.pause();
    else window.speechSynthesis?.resume();
  }

  function toggleSound() {
    const next = !soundRef.current;
    soundRef.current = next;
    setSound(next);
    if (!next) window.speechSynthesis?.cancel();
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* Not remembered, that's all. */
    }
  }

  async function ask(question: string, image: string | null) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    lastAsk.current = { question, image };
    const index = sectionsRef.current.length;
    commit([
      ...sectionsRef.current,
      { question: question || "Photo question", photo: image ? true : undefined, title: "", steps: [], createdAt: new Date().toISOString(), streaming: true },
    ]);
    setFollow(true);
    void run({ s: index, st: 0 });

    const plan = planRef.current;
    planRef.current = null;
    const controller = new AbortController();
    abortRef.current = controller;
    const patch = (fn: (section: LiveSection) => LiveSection) => commit(sectionsRef.current.map((sec, i) => (i === index ? fn(sec) : sec)));

    try {
      const response = await fetch("/api/whiteboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boardId: boardIdRef.current, question, image, planItemId: plan }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Lumi could not answer right now. Please try again.");
      }
      const id = response.headers.get("X-Board-Id");
      if (id && !boardIdRef.current) {
        boardIdRef.current = id;
        /* A query parameter, not a new path: the app shell remounts the page when the path changes. */
        if (window.location.pathname === "/whiteboard") window.history.replaceState(null, "", `/whiteboard?board=${id}`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let seenSteps = -1;
      let seenHeader = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        const { header, steps } = parseBoard(text);
        if (steps.length !== seenSteps || (header && !seenHeader)) {
          seenSteps = steps.length;
          seenHeader = Boolean(header);
          patch((sec) => ({ ...sec, title: header?.title || sec.title, steps }));
          if (index === 0 && header?.title && !initial) setTitle(header.title);
        }
      }
      const { header, steps } = parseBoard(text, true);
      if (steps.length === 0) throw new Error("Lumi could not draw an answer this time. Please try asking again.");
      patch((sec) => ({ ...sec, title: header?.title || sec.title, question: question || header?.problem || sec.question, steps, streaming: false }));
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "Lumi could not answer right now. Please try again.";
      patch((sec) => ({
        ...sec,
        streaming: false,
        error: sec.steps.length > 0 ? "Lumi got cut off before finishing. Ask again to pick it up." : message,
      }));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function retry(index: number) {
    const again = lastAsk.current;
    if (!again || busyRef.current) return;
    stopPlayback();
    commit(sectionsRef.current.filter((_, i) => i !== index));
    void ask(again.question, again.image);
  }

  function close() {
    stopPlayback();
    abortRef.current?.abort();
    if (onClose) onClose();
    else router.push("/whiteboard");
  }

  /* Mount: restore the sound setting, lock page scroll, and start the first question if one was passed in. */
  React.useEffect(() => {
    mounted.current = true;
    setHost(document.body);
    try {
      if (window.localStorage.getItem(SOUND_KEY) === "off") {
        soundRef.current = false;
        setSound(false);
      }
    } catch {
      /* Default to sound on. */
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.speechSynthesis?.getVoices();
    if (initialAsk && !asked.current) {
      asked.current = true;
      void ask(initialAsk.question, initialAsk.image);
    }
    return () => {
      mounted.current = false;
      document.body.style.overflow = previous;
      /* Deferred so a development double-mount does not cancel the first question. */
      window.setTimeout(() => {
        if (mounted.current) return;
        runRef.current++;
        abortRef.current?.abort();
        window.speechSynthesis?.cancel();
      }, 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount
  }, []);

  /* Follow the pen. */
  React.useEffect(() => {
    if (!follow || !cursor) return;
    const root = scrollRef.current;
    if (!root) return;
    const target =
      root.querySelector(`[data-pos="${cursor.s}-${cursor.st}-${cursor.it}"]`) ??
      root.querySelector(`[data-section="${cursor.s}"] [data-tail]`) ??
      root.querySelector(`[data-section="${cursor.s}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [cursor, follow]);

  /* Space pauses and resumes, unless typing. */
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== " " || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, button, a, [role='menu'], [role='dialog']")) return;
      e.preventDefault();
      togglePause();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function userScrolled() {
    if (playing && follow) setFollow(false);
  }

  function itemState(s: number, st: number, it: number): "hidden" | "writing" | "done" {
    if (!cursor) return "done";
    if (s !== cursor.s) return s < cursor.s ? "done" : "hidden";
    if (st !== cursor.st) return st < cursor.st ? "done" : "hidden";
    if (it < cursor.it) return "done";
    return it === cursor.it ? "writing" : "hidden";
  }

  const live = sections[sections.length - 1];
  const thinking = Boolean(busy && live?.streaming && cursor && cursor.s === sections.length - 1 && cursor.st >= live.steps.length);
  const failed = Boolean(live?.error);
  const mood: MascotMood = failed ? "oops" : thinking ? "thinking" : playing ? "happy" : "idle";
  const speaking = playing && !paused && sound && Boolean(speech);
  const boardTitle = title || sections[0]?.title || sections[0]?.question || "Whiteboard";

  if (!host) return null;
  return createPortal(
    <div className={cn("wb-root fixed inset-0 z-40 flex flex-col", fontClass, paused && "wb-paused")} role="region" aria-label={`Whiteboard: ${boardTitle}`}>
      <div className="wb-chrome pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-[var(--wb-bg)] via-[var(--wb-bg)]/75 to-transparent p-3 pb-8 sm:p-5 sm:pb-10">
        <div className="pointer-events-auto flex min-w-0 items-center gap-3">
          <ChromeButton label="Close the whiteboard" onClick={close}>
            <X className="size-5" />
          </ChromeButton>
          <p className="hidden min-w-0 truncate rounded-full bg-[var(--wb-bg)]/80 px-2 text-sm font-medium sm:block" style={{ color: "var(--wb-soft)" }}>
            {boardTitle}
          </p>
        </div>
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {playing ? (
            <button
              type="button"
              onClick={() => setFollow(!follow)}
              aria-pressed={follow}
              className={cn(
                "flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors sm:px-4",
                follow ? "bg-[var(--wb-chrome)] text-white" : "bg-white text-[#0d1428] shadow-pop ring-2 ring-[var(--wb-teal)]",
              )}
              title={follow ? "The board follows Lumi's pen" : "Jump back to where Lumi is writing"}
            >
              <LocateFixed className="size-4" />
              <span className="hidden sm:inline">Follow</span>
            </button>
          ) : null}
          <ChromeButton label={sound ? "Mute Lumi" : "Unmute Lumi"} onClick={toggleSound} pressed={!sound}>
            {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </ChromeButton>
          {playing ? (
            <ChromeButton label={paused ? "Resume" : "Pause"} onClick={togglePause}>
              {paused ? <Play className="size-5" fill="currentColor" /> : <Pause className="size-5" fill="currentColor" />}
            </ChromeButton>
          ) : (
            <ChromeButton
              label="Replay the last answer"
              disabled={sections.length === 0 || busy}
              onClick={() => {
                setFollow(true);
                void run({ s: Math.max(0, sections.length - 1), st: 0 });
              }}
            >
              <RotateCcw className="size-5" />
            </ChromeButton>
          )}
          <Menu
            trigger={
              <ChromeButton label="More options">
                <MoreHorizontal className="size-5" />
              </ChromeButton>
            }
          >
            <MenuItem
              icon={<RotateCcw />}
              onSelect={() => {
                setFollow(true);
                void run({ s: 0, st: 0 });
              }}
            >
              Replay the whole board
            </MenuItem>
            <MenuItem
              icon={<Download />}
              onSelect={() => {
                stopPlayback();
                window.setTimeout(() => window.print(), 50);
              }}
            >
              Save as PDF
            </MenuItem>
            <MenuItem icon={<Plus />} onSelect={close}>
              New board
            </MenuItem>
            {boardIdRef.current ? (
              <>
                <MenuSeparator />
                <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleteOpen(true)}>
                  Delete board
                </MenuItem>
              </>
            ) : null}
          </Menu>
          <span className={cn("relative grid size-11 shrink-0 place-items-center rounded-full bg-[var(--wb-chrome)] sm:size-12", speaking && "wb-speaking")}>
            <Mascot mood={mood} className="size-8 sm:size-9" title="Lumi" />
          </span>
        </div>
      </div>

      {speech ? <SpeechBubble key={speech.id} parts={speech.parts} at={speech.at} paused={paused} /> : null}

      <div
        ref={scrollRef}
        className={cn("wb-scroll wb-dots flex-1 overflow-y-auto overscroll-contain", CLEAR_RAIL)}
        onWheel={userScrolled}
        onTouchMove={userScrolled}
      >
        {/* Below lg the bubble hangs under the top bar, so the board starts lower to stay clear of it. */}
        <div className="wb-print wb-hand mx-auto max-w-[50rem] px-5 pb-60 pt-40 sm:px-12 lg:pt-28">
          {sections.length === 0 ? <EmptyBoard /> : null}
          {sections.map((section, s) => {
            if (cursor && s > cursor.s) return null;
            const autoTitle = section.title && !hasHeading(section) && (!section.streaming || section.steps.length > 0);
            return (
              <section key={`${s}:${section.createdAt}`} data-section={s} className="flow-root">
                {s > 0 ? <hr className="my-12 border-0 border-t-2 border-dashed" style={{ borderColor: "var(--wb-dot)" }} /> : null}
                <p
                  className="mb-1 inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 font-sans text-[12.5px]"
                  style={{ color: "var(--wb-soft)", background: "color-mix(in srgb, var(--wb-dot) 45%, transparent)" }}
                >
                  {section.photo ? <Camera className="size-3.5 shrink-0" /> : null}
                  <span className="truncate">You asked: {section.question}</span>
                </p>
                {autoTitle ? <BoardItemView item={{ t: "heading", text: section.title }} state="done" duration={0} /> : null}
                {section.steps.map((step, st) =>
                  step.write.map((item, it) => {
                    const state = itemState(s, st, it);
                    if (state === "hidden") return null;
                    return (
                      <div key={`${st}.${it}`} data-pos={`${s}-${st}-${it}`}>
                        <BoardItemView item={item} state={state} duration={writeDuration(item)} />
                      </div>
                    );
                  }),
                )}
                {thinking && s === sections.length - 1 ? (
                  <p data-tail className="wb-text mt-3 flex items-center gap-2" style={{ color: "var(--wb-soft)" }}>
                    {section.steps.length === 0 ? "Lumi is thinking" : "Lumi is writing"}
                    <span className="inline-flex gap-1">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="size-1.5 animate-bounce rounded-full" style={{ background: "var(--wb-teal)", animationDelay: `${d * 120}ms` }} />
                      ))}
                    </span>
                  </p>
                ) : null}
                {section.error ? (
                  <div data-tail className="mt-4 rounded-2xl border border-red/30 bg-red-soft p-4 font-sans text-[13px] text-red">
                    <p>{section.error}</p>
                    {s === sections.length - 1 && lastAsk.current ? (
                      <button type="button" onClick={() => retry(s)} className="mt-2 font-semibold underline underline-offset-2">
                        Try again
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          "wb-chrome pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[var(--wb-bg)] via-[var(--wb-bg)]/70 to-transparent p-3 pt-10 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5 sm:pt-12",
          CLEAR_RAIL_BAR,
        )}
      >
        <div className="pointer-events-auto mx-auto max-w-2xl">
          <AskBar onAsk={(q, img) => void ask(q, img)} disabled={busy} placeholder={sections.length ? "Ask a follow-up…" : "Ask anything…"} autoFocus={!initialAsk && sections.length === 0} />
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this board?"
        description="Everything Lumi wrote on it is deleted. This cannot be undone."
        onConfirm={async () => {
          const id = boardIdRef.current;
          if (!id) return;
          const result = await deleteWhiteboard({ id });
          if (!result.ok) return toast.error(result.error);
          setDeleteOpen(false);
          toast.success("Board deleted.");
          close();
          router.refresh();
        }}
      />
    </div>,
    host,
  );
}

/** Round dark control. Passes other props through so it can be a menu trigger. */
function ChromeButton({ label, pressed, children, className, ...props }: React.ComponentProps<"button"> & { label: string; pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      {...props}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full bg-[var(--wb-chrome)] text-white transition-[transform,opacity] hover:opacity-90 active:scale-95 disabled:opacity-40 sm:size-12",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Lumi's speech bubble, hanging from the avatar in the top right corner. On large
 * screens it shows the whole step with the sentence being spoken picked out; on
 * smaller screens only the current sentence, so it stays small.
 */
function SpeechBubble({ parts, at, paused }: { parts: string[]; at: number; paused: boolean }) {
  const boxRef = React.useRef<HTMLDivElement>(null);

  /* Keep the current sentence in view when a long step scrolls inside the bubble. */
  React.useEffect(() => {
    const box = boxRef.current;
    const current = box?.querySelector<HTMLElement>(`[data-part="${at}"]`);
    if (!box || !current || box.scrollHeight <= box.clientHeight) return;
    const top = current.offsetTop;
    const bottom = top + current.offsetHeight;
    if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, top - 12), behavior: "smooth" });
  }, [at]);

  return (
    <div className="wb-chrome wb-bubble pointer-events-auto absolute right-3 top-[4.25rem] z-20 w-[min(22rem,calc(100%-1.5rem))] sm:right-5 sm:top-[5.25rem] lg:w-[18rem] xl:w-[19.5rem]">
      <span aria-hidden className="absolute -top-1.5 right-4 size-3.5 rotate-45 rounded-[3px] bg-[var(--wb-chrome)] sm:right-[17px]" />
      <div
        ref={boxRef}
        aria-live="polite"
        className="relative max-h-[7.75rem] overflow-y-auto overscroll-contain rounded-2xl bg-[var(--wb-chrome)] px-4 py-3 font-sans text-[14px] leading-relaxed text-white shadow-pop ring-1 ring-white/10 lg:max-h-[calc(100dvh-15rem)] lg:text-[15px]"
      >
        {parts.map((part, i) => (
          <span
            key={i}
            data-part={i}
            className={cn(
              "transition-colors duration-300",
              i === at ? "text-white" : "hidden lg:inline",
              i < at && "text-white/65",
              i > at && "text-white/45",
            )}
          >
            <RichText text={part} />
            {i < parts.length - 1 ? " " : null}
          </span>
        ))}
        {paused ? <span className="mt-1.5 block text-[11.5px] font-semibold uppercase tracking-wide text-white/50">Paused</span> : null}
      </div>
    </div>
  );
}

function EmptyBoard() {
  return (
    <div className="grid place-items-center pt-16 text-center">
      <Mascot mood="happy" className="size-24" />
      <p className="wb-heading !text-[2rem]">What are we solving today?</p>
      <p className="wb-text" style={{ color: "var(--wb-soft)" }}>
        Type a question or snap a photo of the problem. I&apos;ll explain it out loud while I write it out.
      </p>
    </div>
  );
}
