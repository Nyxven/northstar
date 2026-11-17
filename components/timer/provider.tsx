"use client";

import * as React from "react";
import { logStudySession } from "@/lib/actions/study";
import { fireConfetti } from "@/components/ui/confetti";
import { useToast } from "@/components/ui/toast";

export type TimerSettings = { focus: number; shortBreak: number; longBreak: number; longBreakEvery: number; sound: boolean };
export type TimerMode = "focus" | "short" | "long";
type Status = "idle" | "running" | "paused";

type Persisted = {
  mode: TimerMode;
  status: Status;
  /** Epoch ms when the running phase ends. */
  endAt: number | null;
  /** Remaining ms while idle or paused. */
  remaining: number;
  /** Focus blocks finished in the current cycle. */
  cycle: number;
  subjectId: string | null;
  taskId: string | null;
  /** endAt values already written to the study log, so two tabs never log the same block twice. */
  logged: number[];
};

type TimerContextValue = {
  settings: TimerSettings;
  setSettings: (settings: TimerSettings) => void;
  mode: TimerMode;
  status: Status;
  remainingMs: number;
  totalMs: number;
  cycle: number;
  subjectId: string | null;
  taskId: string | null;
  setSubject: (id: string | null) => void;
  setTask: (id: string | null) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  selectMode: (mode: TimerMode) => void;
  ready: boolean;
};

const STORAGE_KEY = "northstar-timer-v1";
const TimerContext = React.createContext<TimerContextValue | null>(null);

export function useTimer() {
  const ctx = React.useContext(TimerContext);
  if (!ctx) throw new Error("useTimer must be used inside <TimerProvider>");
  return ctx;
}

function durationMs(mode: TimerMode, s: TimerSettings) {
  return (mode === "focus" ? s.focus : mode === "short" ? s.shortBreak : s.longBreak) * 60_000;
}

function chime(kind: "focus" | "break") {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const audio = new Ctx();
    const notes = kind === "focus" ? [659.25, 783.99, 1046.5] : [783.99, 659.25];
    notes.forEach((frequency, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      const at = audio.currentTime + i * 0.2;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.55);
    });
    window.setTimeout(() => void audio.close(), 1500);
  } catch {
    /* Sound is optional. */
  }
}

function load(): Persisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Persisted;
    if (!["focus", "short", "long"].includes(value.mode)) return null;
    return { ...value, logged: Array.isArray(value.logged) ? value.logged.slice(-20) : [] };
  } catch {
    return null;
  }
}

/**
 * The Pomodoro timer lives above the page content, so it keeps running while
 * the student moves around the app. Its state is saved as an absolute end
 * time: closing the tab or reloading never loses or stretches a session.
 */
export function TimerProvider({ initialSettings, children }: { initialSettings: TimerSettings; children: React.ReactNode }) {
  const toast = useToast();
  const [settings, setSettingsState] = React.useState(initialSettings);
  const [state, setState] = React.useState<Persisted>(() => ({
    mode: "focus",
    status: "idle",
    endAt: null,
    remaining: initialSettings.focus * 60_000,
    cycle: 0,
    subjectId: null,
    taskId: null,
    logged: [],
  }));
  const [now, setNow] = React.useState(() => Date.now());
  const [ready, setReady] = React.useState(false);
  const stateRef = React.useRef(state);
  const settingsRef = React.useRef(settings);
  stateRef.current = state;
  settingsRef.current = settings;

  const commit = React.useCallback((next: Persisted) => {
    stateRef.current = next;
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Storage unavailable: the timer still works for this tab. */
    }
  }, []);

  const logFocus = React.useCallback(
    (minutes: number, completed: boolean, marker: number) => {
      const latest = load() ?? stateRef.current;
      if (latest.logged.includes(marker)) return;
      const s = stateRef.current;
      commit({ ...s, logged: [...s.logged, marker].slice(-20) });
      void logStudySession({ kind: "pomodoro", minutes, subjectId: s.subjectId, taskId: s.taskId }).then((result) => {
        if (!result.ok) return toast.error(`Your focus time could not be saved: ${result.error}`);
        if (result.data.goalReached) {
          fireConfetti();
          toast.success("Daily study goal reached. Well done.");
        } else if (result.data.streakExtended) {
          toast.success(`Streak: ${result.data.streak} ${result.data.streak === 1 ? "day" : "days"}. Keep it going.`);
        } else if (completed) {
          toast.success(`${minutes} minutes of focus logged.`);
        }
      });
    },
    [commit, toast],
  );

  const finishPhase = React.useCallback(
    (endAt: number, silent: boolean) => {
      const s = stateRef.current;
      const cfg = settingsRef.current;
      if (s.mode === "focus") {
        logFocus(cfg.focus, true, endAt);
        const cycle = s.cycle + 1;
        const nextMode: TimerMode = cycle % cfg.longBreakEvery === 0 ? "long" : "short";
        commit({ ...stateRef.current, mode: nextMode, status: "idle", endAt: null, remaining: durationMs(nextMode, cfg), cycle });
        if (!silent && cfg.sound) chime("focus");
      } else {
        commit({ ...s, mode: "focus", status: "idle", endAt: null, remaining: durationMs("focus", cfg) });
        if (!silent && cfg.sound) chime("break");
      }
    },
    [commit, logFocus],
  );

  /* Restore after a reload or a new tab. */
  React.useEffect(() => {
    const saved = load();
    if (saved) {
      stateRef.current = saved;
      setState(saved);
      if (saved.status === "running" && saved.endAt && saved.endAt <= Date.now()) finishPhase(saved.endAt, true);
    }
    setNow(Date.now());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = load();
      if (next) {
        stateRef.current = next;
        setState(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [finishPhase]);

  /* Tick only while running. */
  React.useEffect(() => {
    if (state.status !== "running" || !state.endAt) return;
    const endAt = state.endAt;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endAt && stateRef.current.status === "running" && stateRef.current.endAt === endAt) {
        finishPhase(endAt, false);
      }
    };
    tick();
    const interval = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state.status, state.endAt, finishPhase]);

  const remainingMs = state.status === "running" && state.endAt ? Math.max(0, state.endAt - now) : state.remaining;
  const totalMs = durationMs(state.mode, settings);

  /* Show the countdown in the tab title while a session is active. */
  React.useEffect(() => {
    if (state.status === "idle") return;
    const original = document.title;
    const seconds = Math.ceil(remainingMs / 1000);
    document.title = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} · ${state.mode === "focus" ? "Focus" : "Break"}`;
    return () => {
      document.title = original;
    };
  }, [remainingMs, state.status, state.mode]);

  const value = React.useMemo<TimerContextValue>(() => {
    const cfg = settings;
    return {
      settings,
      ready,
      mode: state.mode,
      status: state.status,
      remainingMs,
      totalMs,
      cycle: state.cycle,
      subjectId: state.subjectId,
      taskId: state.taskId,
      setSettings: (next) => {
        setSettingsState(next);
        settingsRef.current = next;
        const s = stateRef.current;
        if (s.status === "idle") commit({ ...s, remaining: durationMs(s.mode, next) });
      },
      setSubject: (id) => commit({ ...stateRef.current, subjectId: id }),
      setTask: (id) => commit({ ...stateRef.current, taskId: id }),
      start: () => {
        const s = stateRef.current;
        if (s.status === "running") return;
        const remaining = s.remaining > 0 ? s.remaining : durationMs(s.mode, cfg);
        commit({ ...s, status: "running", endAt: Date.now() + remaining, remaining });
        setNow(Date.now());
      },
      pause: () => {
        const s = stateRef.current;
        if (s.status !== "running" || !s.endAt) return;
        commit({ ...s, status: "paused", remaining: Math.max(0, s.endAt - Date.now()), endAt: null });
      },
      reset: () => {
        const s = stateRef.current;
        commit({ ...s, status: "idle", endAt: null, remaining: durationMs(s.mode, cfg) });
      },
      skip: () => {
        const s = stateRef.current;
        if (s.mode === "focus") {
          /* Leaving a focus block early still credits the time actually spent. */
          const left = s.status === "running" && s.endAt ? s.endAt - Date.now() : s.remaining;
          const elapsed = Math.floor((durationMs("focus", cfg) - left) / 60_000);
          if (s.status !== "idle" && elapsed >= 5) logFocus(elapsed, false, Date.now());
          const cycle = s.cycle + 1;
          const nextMode: TimerMode = cycle % cfg.longBreakEvery === 0 ? "long" : "short";
          commit({ ...stateRef.current, mode: nextMode, status: "idle", endAt: null, remaining: durationMs(nextMode, cfg), cycle });
        } else {
          commit({ ...s, mode: "focus", status: "idle", endAt: null, remaining: durationMs("focus", cfg) });
        }
      },
      selectMode: (mode) => {
        const s = stateRef.current;
        commit({ ...s, mode, status: "idle", endAt: null, remaining: durationMs(mode, cfg) });
      },
    };
  }, [settings, ready, state, remainingMs, totalMs, commit, logFocus]);

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function formatClock(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Call before signing out so a running timer never carries over to the next account on this device. */
export function clearTimerStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
