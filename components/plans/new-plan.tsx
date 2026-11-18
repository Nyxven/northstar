"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { runAiTask } from "@/lib/ai-task";
import { cn } from "@/lib/utils";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/field";
import { Mascot } from "@/components/ui/mascot";
import { Notice, Panel } from "@/components/ui/primitives";
import { WEEKDAYS } from "./meta";

const DAILY = [15, 30, 45, 60, 90, 120];

export function NewPlanForm({
  aiReady,
  documents,
  decks,
  subjects,
  studyDays,
  today,
  initialTopics,
  initialTitle,
}: {
  aiReady: boolean;
  documents: { id: string; name: string }[];
  decks: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  studyDays: number[];
  today: string;
  initialTopics?: string;
  initialTitle?: string;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initialTitle ?? "");
  const [subject, setSubject] = React.useState("");
  const [examDate, setExamDate] = React.useState("");
  const [noDate, setNoDate] = React.useState(false);
  const [material, setMaterial] = React.useState<MaterialChoice | null>(initialTopics ? { source: "topic", topic: initialTopics } : null);
  const [daily, setDaily] = React.useState(45);
  const [days, setDays] = React.useState<number[]>(studyDays.length ? studyDays : [1, 2, 3, 4, 5]);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  if (!aiReady) {
    return (
      <Notice tone="amber" title="AI is not connected yet">
        Study plans are built by AI, which needs an AI provider key on the server (AI_API_KEY).
      </Notice>
    );
  }

  const ready = title.trim().length >= 2 && material && days.length > 0 && (noDate || examDate);

  return (
    <Panel className="max-w-2xl space-y-5 p-5">
      <Field label="What are you studying for?" htmlFor="plan-title">
        <Input id="plan-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="e.g. UPCAT Math, Biology finals, NMAT Chemistry" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Exam date" htmlFor="plan-date">
          <Input id="plan-date" type="date" value={examDate} min={today} disabled={noDate} onChange={(e) => setExamDate(e.target.value)} />
          <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 text-[13px] text-muted">
            <Checkbox checked={noDate} onChange={setNoDate} label="No exam date yet" />
            No exam date yet
          </label>
        </Field>
        <Field label="Subject" htmlFor="plan-subject" optional>
          <Select id="plan-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">None</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div>
        <p className="mb-2 text-[13px] font-medium">What should it cover?</p>
        <MaterialPicker value={material} onChange={setMaterial} documents={documents} decks={decks} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Study time per day" htmlFor="plan-daily">
          <Select id="plan-daily" value={String(daily)} onChange={(e) => setDaily(Number(e.target.value))}>
            {DAILY.map((m) => (
              <option key={m} value={m}>
                {m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : `${m / 60} hours`}
              </option>
            ))}
          </Select>
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-medium">Study days</p>
          <div role="group" aria-label="Study days" className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((label, i) => {
              const on = days.includes(i);
              return (
                <button
                  key={label}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setDays(on ? days.filter((d) => d !== i) : [...days, i].sort())}
                  className={cn(
                    "h-9 min-w-11 rounded-[10px] border px-2 text-[12.5px] font-medium transition-colors",
                    on ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {error ? (
        <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
          {error}
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        {pending ? (
          <p className="flex items-center gap-2 text-xs text-muted">
            <Mascot mood="thinking" className="size-7" />
            Lumi is mapping out your days…
          </p>
        ) : (
          <p className="text-xs text-faint">You can reschedule missed days any time.</p>
        )}
        <Button
          variant="primary"
          loading={pending}
          disabled={!ready}
          onClick={() =>
            material &&
            startTransition(async () => {
              setError(null);
              const result = await runAiTask("plan", {
                title: title.trim(),
                subject: subject || null,
                examDate: noDate ? null : examDate || null,
                material,
                dailyMinutes: daily,
                studyDays: days,
              });
              if (!result.ok) return setError(result.error);
              router.push(`/plans/${result.data.id}`);
            })
          }
        >
          <Sparkles className="size-4" />
          {pending ? "Planning…" : "Create my plan"}
        </Button>
      </div>
    </Panel>
  );
}
