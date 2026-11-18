"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock, Sparkles } from "lucide-react";
import type { PracticeType } from "@/lib/actions/practice";
import { runAiTask } from "@/lib/ai-task";
import { cn } from "@/lib/utils";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button } from "@/components/ui/button";
import { Field, Select, Switch } from "@/components/ui/field";
import { Mascot } from "@/components/ui/mascot";
import { Notice, Panel } from "@/components/ui/primitives";

const TYPES: { value: PracticeType; label: string; hint: string; minutes: number }[] = [
  { value: "multiple_choice", label: "Multiple choice", hint: "1 point", minutes: 1.5 },
  { value: "true_false", label: "True or false", hint: "1 point", minutes: 0.75 },
  { value: "short_answer", label: "Short answer", hint: "2 points", minutes: 2 },
  { value: "written", label: "Written", hint: "5 points, graded by AI", minutes: 6 },
];

export function PracticeBuilder({
  aiReady,
  documents,
  decks,
  subjects,
  initialTopic,
}: {
  aiReady: boolean;
  documents: { id: string; name: string }[];
  decks: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  initialTopic?: string;
}) {
  const router = useRouter();
  const [material, setMaterial] = React.useState<MaterialChoice | null>(initialTopic ? { source: "topic", topic: initialTopic } : null);
  const [count, setCount] = React.useState(15);
  const [difficulty, setDifficulty] = React.useState<"Easy" | "Medium" | "Hard" | "Mixed">("Mixed");
  const [types, setTypes] = React.useState<PracticeType[]>(["multiple_choice", "true_false", "short_answer", "written"]);
  const [timed, setTimed] = React.useState(true);
  const [subject, setSubject] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  if (!aiReady) {
    return (
      <Notice tone="amber" title="AI is not connected yet">
        Practice tests are written and graded by AI, which needs an AI provider key on the server (AI_API_KEY).
      </Notice>
    );
  }

  /* A rough time limit: the average minutes per chosen type, times the number of questions. */
  const perQuestion = types.length ? types.reduce((sum, t) => sum + (TYPES.find((x) => x.value === t)?.minutes ?? 1), 0) / types.length : 1;
  const estimate = Math.max(5, Math.ceil((perQuestion * count) / 5) * 5);

  return (
    <Panel className="max-w-2xl space-y-5 p-5">
      <MaterialPicker value={material} onChange={setMaterial} documents={documents} decks={decks} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Questions" htmlFor="practice-count">
          <Select id="practice-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
            {[5, 10, 15, 20, 25, 30].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Difficulty" htmlFor="practice-difficulty">
          <Select id="practice-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
            {["Easy", "Medium", "Hard", "Mixed"].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Subject" htmlFor="practice-subject" optional>
          <Select id="practice-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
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
        <p className="mb-2 text-[13px] font-medium">Question types</p>
        <div role="group" aria-label="Question types" className="grid gap-2 sm:grid-cols-2">
          {TYPES.map((t) => {
            const on = types.includes(t.value);
            return (
              <button
                key={t.value}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setTypes(on ? types.filter((x) => x !== t.value) : [...types, t.value])}
                className={cn(
                  "flex items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-left text-[13px] transition-colors duration-200",
                  on ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong",
                )}
              >
                <span className={cn("font-medium", on ? "text-accent-text" : "text-fg")}>{t.label}</span>
                <span className="text-[11.5px] text-muted">{t.hint}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[13px] font-medium">
            <Clock className="size-3.5 text-muted" />
            Timed, like the real exam
          </p>
          <p className="mt-0.5 text-xs text-muted">{timed ? `About ${estimate} minutes for ${count} questions.` : "Take as long as you need."}</p>
        </div>
        <Switch checked={timed} onChange={setTimed} label="Timed test" />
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
            Lumi is writing your test. Bigger tests take up to a minute.
          </p>
        ) : (
          <p className="text-xs text-faint">AI can make mistakes. Every answer comes with an explanation.</p>
        )}
        <Button
          variant="primary"
          loading={pending}
          disabled={!material || types.length === 0}
          onClick={() =>
            material &&
            startTransition(async () => {
              setError(null);
              const result = await runAiTask("practice", { material, count, difficulty, types, timed, subject: subject || null });
              if (!result.ok) return setError(result.error);
              router.push(`/practice/${result.data.id}`);
            })
          }
        >
          <Sparkles className="size-4" />
          {pending ? "Writing…" : "Create test"}
        </Button>
      </div>
    </Panel>
  );
}
