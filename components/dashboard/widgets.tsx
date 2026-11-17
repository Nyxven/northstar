"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { toggleTask } from "@/lib/actions/tasks";
import type { Priority } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { fireConfetti } from "@/components/ui/confetti";
import { Checkbox } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

/** Rolls a number up from zero on first paint. Skipped for reduced motion. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = React.useState(value);
  const previous = React.useRef(0);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value === previous.current) {
      setShown(value);
      previous.current = value;
      return;
    }
    const from = previous.current;
    const start = performance.now();
    const duration = 500;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(from + (value - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
      else previous.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className={cn("tabular", className)}>{shown}</span>;
}

const TONE_BAR: Record<Priority["tone"], string> = {
  red: "bg-red",
  amber: "bg-amber",
  blue: "bg-accent",
  neutral: "bg-line-strong",
};

export function PriorityList({ priorities }: { priorities: Priority[] }) {
  const toast = useToast();
  const [done, setDone] = React.useState<Set<string>>(new Set());
  const [, startTransition] = React.useTransition();

  function complete(priority: Priority) {
    if (!priority.taskId) return;
    const taskId = priority.taskId;
    const next = new Set(done).add(priority.id);
    setDone(next);
    if (priorities.filter((p) => p.taskId).every((p) => next.has(p.id))) fireConfetti();
    startTransition(async () => {
      const result = await toggleTask({ id: taskId, done: true });
      if (!result.ok) {
        setDone((current) => {
          const reverted = new Set(current);
          reverted.delete(priority.id);
          return reverted;
        });
        toast.error(result.error);
      }
    });
  }

  return (
    <ul className="divide-y divide-line">
      {priorities.map((p) => {
        const isDone = done.has(p.id);
        return (
          <li key={p.id} className={cn("flex items-center gap-3 py-3 pl-4 pr-3 transition-opacity duration-300", isDone && "opacity-50")}>
            {p.taskId ? (
              <Checkbox checked={isDone} onChange={() => !isDone && complete(p)} label={`Mark "${p.title}" as done`} />
            ) : (
              <span className={cn("ml-2 mr-[7px] h-5 w-1 shrink-0 rounded-full", TONE_BAR[p.tone])} aria-hidden="true" />
            )}
            <Link href={p.href} className="group flex min-w-0 flex-1 items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-[13.5px] font-medium", isDone && "line-through")}>{p.title}</span>
                <span className={cn("block truncate text-xs", p.tone === "red" ? "text-red" : "text-muted")}>{p.detail}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Circular progress toward the daily study goal. Caps at 100%: more is not "better". */
export function GoalRing({ minutes, goal, size = 92 }: { minutes: number; goal: number; size?: number }) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const ratio = goal > 0 ? Math.min(1, minutes / goal) : 0;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const reached = ratio >= 1;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`${minutes} of ${goal} minutes studied today`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-hover" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - (mounted ? ratio : 0))}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out-soft", reached ? "stroke-green" : "stroke-accent")}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-lg font-semibold leading-none tracking-tight">
            <CountUp value={minutes} />
            <span className="text-xs font-normal text-muted">m</span>
          </p>
          <p className="mt-1 text-[10px] text-faint">of {goal}m</p>
        </div>
      </div>
    </div>
  );
}

export function WeekBars({ week, goal, today }: { week: { date: string; minutes: number }[]; goal: number; today: string }) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const max = Math.max(goal, ...week.map((d) => d.minutes), 1);
  const labels = ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <div className="flex h-20 items-end gap-1.5" role="img" aria-label="Study minutes for each day this week">
      {week.map((day, i) => {
        const height = Math.max(day.minutes > 0 ? 8 : 3, (day.minutes / max) * 100);
        return (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5" title={`${day.minutes} minutes`}>
            <div className="flex h-14 w-full items-end">
              <div
                className={cn(
                  "w-full rounded-[5px] transition-[height] duration-500 ease-out-soft",
                  day.minutes === 0 ? "bg-hover" : day.minutes >= goal ? "bg-green" : "bg-accent",
                  day.date > today && "opacity-40",
                )}
                style={{ height: `${mounted ? height : 3}%` }}
              />
            </div>
            <span className={cn("text-[10px]", day.date === today ? "font-semibold text-accent-text" : "text-faint")}>{labels[i]}</span>
          </div>
        );
      })}
    </div>
  );
}
