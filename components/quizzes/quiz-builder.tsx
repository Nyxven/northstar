"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import type { QuestionType } from "@/lib/actions/quizzes";
import { runAiTask } from "@/lib/ai-task";
import { cn } from "@/lib/utils";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { Notice, Panel } from "@/components/ui/primitives";

const TYPES: { value: QuestionType; label: string }[] = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "true_false", label: "True or false" },
  { value: "identification", label: "Identification" },
];

export function QuizBuilder({
  aiReady,
  documents,
  decks,
  subjects,
  initialDeckId,
}: {
  aiReady: boolean;
  documents: { id: string; name: string }[];
  decks: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  initialDeckId?: string;
}) {
  const router = useRouter();
  const [material, setMaterial] = React.useState<MaterialChoice | null>(initialDeckId ? { source: "deck", deckId: initialDeckId } : null);
  const [count, setCount] = React.useState(10);
  const [difficulty, setDifficulty] = React.useState<"Easy" | "Medium" | "Hard" | "Mixed">("Mixed");
  const [types, setTypes] = React.useState<QuestionType[]>(["multiple_choice", "true_false"]);
  const [subject, setSubject] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  if (!aiReady) {
    return (
      <Notice tone="amber" title="AI is not connected yet">
        Generating quizzes needs an AI provider key on the server (AI_API_KEY). Flashcards still work without it: you can make
        cards yourself and study them with spaced repetition.
      </Notice>
    );
  }

  return (
    <Panel className="max-w-2xl space-y-5 p-5">
      <MaterialPicker value={material} onChange={setMaterial} documents={documents} decks={decks} initialDeckId={initialDeckId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Questions" htmlFor="quiz-count">
          <Select id="quiz-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
            {[5, 10, 15, 20, 25].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Difficulty" htmlFor="quiz-difficulty">
          <Select id="quiz-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
            {["Easy", "Medium", "Hard", "Mixed"].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Subject" htmlFor="quiz-subject" optional>
          <Select id="quiz-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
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
        <div role="group" aria-label="Question types" className="flex flex-wrap gap-2">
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
                  "h-9 rounded-[10px] border px-3.5 text-[13px] font-medium transition-colors duration-200",
                  on ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:border-line-strong",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      {error ? (
        <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
          {error}
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs text-faint">AI can make mistakes. Each answer comes with an explanation you can check.</p>
        <Button
          variant="primary"
          loading={pending}
          disabled={!material || types.length === 0}
          onClick={() =>
            material &&
            startTransition(async () => {
              setError(null);
              const result = await runAiTask("quiz", { material, count, difficulty, types, subject: subject || null });
              if (!result.ok) return setError(result.error);
              router.push(`/quizzes/${result.data.id}`);
            })
          }
        >
          <Sparkles className="size-4" />
          {pending ? "Writing questions…" : "Generate quiz"}
        </Button>
      </div>
    </Panel>
  );
}
