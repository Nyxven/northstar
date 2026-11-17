"use client";

import * as React from "react";
import { Pause, Play, RotateCcw, Settings2, SkipForward, Volume2, VolumeX } from "lucide-react";
import { updatePomodoroSettings } from "@/lib/actions/profile";
import { cn, formatMinutes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { Panel, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { formatClock, useTimer, type TimerMode, type TimerSettings } from "./provider";

const MODE_LABEL: Record<TimerMode, string> = { focus: "Focus", short: "Short break", long: "Long break" };

export function FocusPage({
  subjects,
  tasks,
  todaySessions,
  todayMinutes,
}: {
  subjects: { id: string; name: string }[];
  tasks: { id: string; title: string }[];
  todaySessions: number;
  todayMinutes: number;
}) {
  const timer = useTimer();
  const toast = useToast();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [, startTransition] = React.useTransition();

  const size = 280;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = timer.totalMs > 0 ? 1 - timer.remainingMs / timer.totalMs : 0;
  const running = timer.status === "running";
  const inCycle = timer.cycle % timer.settings.longBreakEvery;
  const filled = timer.mode === "long" && inCycle === 0 && timer.cycle > 0 ? timer.settings.longBreakEvery : inCycle;

  function toggleSound() {
    const next = { ...timer.settings, sound: !timer.settings.sound };
    timer.setSettings(next);
    startTransition(async () => {
      const result = await updatePomodoroSettings(next);
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex flex-col items-center">
        <Segmented
          label="Timer mode"
          value={timer.mode}
          onChange={(mode) => timer.selectMode(mode)}
          options={[
            { value: "focus", label: "Focus" },
            { value: "short", label: "Short break" },
            { value: "long", label: "Long break" },
          ]}
        />

        <div className="relative mt-8" style={{ width: size, height: size, maxWidth: "80vw" }}>
          <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden="true">
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-hover" />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - (timer.ready ? progress : 0))}
              className={cn("transition-[stroke-dashoffset] duration-500 ease-linear", timer.mode === "focus" ? "stroke-accent" : "stroke-green")}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">{MODE_LABEL[timer.mode]}</p>
              <p
                className={cn("tabular mt-1 text-6xl font-semibold tracking-tight transition-opacity", !timer.ready && "opacity-0")}
                role="timer"
                aria-live="off"
                aria-label={`${formatClock(timer.remainingMs)} remaining`}
              >
                {formatClock(timer.remainingMs)}
              </p>
              <div className="mt-3 flex justify-center gap-1.5" aria-label={`${filled} of ${timer.settings.longBreakEvery} focus sessions until a long break`}>
                {Array.from({ length: timer.settings.longBreakEvery }, (_, i) => (
                  <span key={i} className={cn("size-2 rounded-full transition-colors duration-300", i < filled ? "bg-accent" : "bg-hover")} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Button variant="secondary" size="icon" className="size-11 rounded-full" onClick={timer.reset} aria-label="Reset timer" title="Reset" disabled={timer.status === "idle" && timer.remainingMs === timer.totalMs}>
            <RotateCcw className="size-[18px]" />
          </Button>
          <Button variant="primary" size="lg" className="h-13 min-w-40 rounded-full text-base" onClick={running ? timer.pause : timer.start}>
            {running ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
            {running ? "Pause" : timer.status === "paused" ? "Resume" : "Start"}
          </Button>
          <Button variant="secondary" size="icon" className="size-11 rounded-full" onClick={timer.skip} aria-label="Skip to the next session" title="Skip">
            <SkipForward className="size-[18px]" />
          </Button>
        </div>

        <div className="mt-6 flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={toggleSound} aria-pressed={!timer.settings.sound}>
            {timer.settings.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            {timer.settings.sound ? "Sound on" : "Muted"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings2 className="size-4" />
            Timer settings
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <Panel className="grid grid-cols-2 gap-px overflow-hidden bg-line">
          <div className="bg-surface p-4">
            <p className="text-2xl font-semibold leading-none tracking-tight">{todaySessions}</p>
            <p className="mt-1.5 text-xs text-muted">Focus sessions today</p>
          </div>
          <div className="bg-surface p-4">
            <p className="text-2xl font-semibold leading-none tracking-tight">{formatMinutes(todayMinutes)}</p>
            <p className="mt-1.5 text-xs text-muted">Focus time today</p>
          </div>
        </Panel>

        <Panel className="space-y-4 p-4">
          <Field label="Studying" htmlFor="focus-subject" optional>
            <Select id="focus-subject" value={timer.subjectId ?? ""} onChange={(e) => timer.setSubject(e.target.value || null)}>
              <option value="">No subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Working on" htmlFor="focus-task" optional>
            <Select id="focus-task" value={timer.taskId ?? ""} onChange={(e) => timer.setTask(e.target.value || null)}>
              <option value="">No task</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </Field>
        </Panel>

        <p className="text-xs leading-relaxed text-faint">
          The timer keeps running while you use other pages or reload. Finished focus sessions are added to your study
          time. Skipping a focus session early still saves the minutes you spent, from 5 minutes up.
        </p>
      </div>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} settings={timer.settings} onSaved={timer.setSettings} />
    </div>
  );
}

function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: TimerSettings;
  onSaved: (settings: TimerSettings) => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const fields: { name: keyof Omit<TimerSettings, "sound">; label: string; min: number; max: number; suffix: string }[] = [
    { name: "focus", label: "Focus", min: 1, max: 180, suffix: "minutes" },
    { name: "shortBreak", label: "Short break", min: 1, max: 60, suffix: "minutes" },
    { name: "longBreak", label: "Long break", min: 1, max: 90, suffix: "minutes" },
    { name: "longBreakEvery", label: "Long break after", min: 2, max: 10, suffix: "focus sessions" },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Timer settings"
      size="sm"
      footer={
        <>
          <Button
            variant="ghost"
            className="sm:mr-auto"
            onClick={() => {
              const form = document.getElementById("timer-form") as HTMLFormElement | null;
              if (!form) return;
              (form.elements.namedItem("focus") as HTMLInputElement).value = "25";
              (form.elements.namedItem("shortBreak") as HTMLInputElement).value = "5";
              (form.elements.namedItem("longBreak") as HTMLInputElement).value = "15";
              (form.elements.namedItem("longBreakEvery") as HTMLInputElement).value = "4";
            }}
          >
            Reset to defaults
          </Button>
          <Button type="submit" form="timer-form" variant="primary" loading={pending}>
            Save
          </Button>
        </>
      }
    >
      <form
        id="timer-form"
        key={String(open)}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const next: TimerSettings = {
            focus: Number(form.get("focus")),
            shortBreak: Number(form.get("shortBreak")),
            longBreak: Number(form.get("longBreak")),
            longBreakEvery: Number(form.get("longBreakEvery")),
            sound: settings.sound,
          };
          if (Object.values(next).some((v) => typeof v === "number" && !Number.isInteger(v))) {
            return setError("Use whole numbers for every setting.");
          }
          setError(null);
          startTransition(async () => {
            const result = await updatePomodoroSettings(next);
            if (!result.ok) return setError(result.error);
            onSaved(result.data);
            toast.success("Timer settings saved.");
            onOpenChange(false);
          });
        }}
      >
        {fields.map((f) => (
          <Field key={f.name} label={f.label} htmlFor={`timer-${f.name}`}>
            <div className="flex items-center gap-3">
              <Input id={`timer-${f.name}`} name={f.name} type="number" inputMode="numeric" min={f.min} max={f.max} defaultValue={settings[f.name]} required className="w-24" />
              <span className="text-[13px] text-muted">{f.suffix}</span>
            </div>
          </Field>
        ))}
        {error ? (
          <p role="alert" className="text-xs text-red">
            {error}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
