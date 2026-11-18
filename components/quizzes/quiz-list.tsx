"use client";

import * as React from "react";
import Link from "next/link";
import { ClipboardList, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { deleteQuiz } from "@/lib/actions/quizzes";
import { formatDate } from "@/lib/dates";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Menu, MenuItem } from "@/components/ui/menu";
import { Badge, EmptyState, Panel, SectionTitle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type QuizSummary = {
  id: string;
  title: string;
  subject: string | null;
  difficulty: string;
  questions: number;
  created: string;
  best: number | null;
  attempts: number;
};

function scoreTone(pct: number) {
  return pct >= 80 ? "green" : pct >= 50 ? "amber" : "red";
}

/** Simple line of the last attempts' scores, oldest to newest. */
function Trend({ points }: { points: { pct: number; date: string }[] }) {
  if (points.length < 2) return null;
  const w = 600;
  const h = 120;
  const step = w / (points.length - 1);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - (p.pct / 100) * h).toFixed(1)}`).join(" ");
  const average = Math.round(points.reduce((s, p) => s + p.pct, 0) / points.length);
  return (
    <Panel className="mb-8 p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-[13px] font-semibold">Scores over time</p>
        <p className="text-xs text-muted">Average {average}% over {plural(points.length, "attempt")}</p>
      </div>
      <svg viewBox={`-6 -6 ${w + 12} ${h + 12}`} className="h-28 w-full" preserveAspectRatio="none" role="img" aria-label={`Quiz scores over your last ${points.length} attempts, averaging ${average} percent`}>
        <line x1="0" x2={w} y1={h / 2} y2={h / 2} className="stroke-line" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        <path d={path} fill="none" className="stroke-accent" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          <circle key={i} cx={i * step} cy={h - (p.pct / 100) * h} r="4" className="fill-accent" vectorEffect="non-scaling-stroke">
            <title>{`${formatDate(p.date)}: ${p.pct}%`}</title>
          </circle>
        ))}
      </svg>
    </Panel>
  );
}

export function QuizList({ quizzes, trend }: { quizzes: QuizSummary[]; trend: { pct: number; date: string }[] }) {
  const toast = useToast();
  const [deleting, setDeleting] = React.useState<QuizSummary | null>(null);
  const [pending, startTransition] = React.useTransition();

  if (quizzes.length === 0) {
    return (
      <Panel>
        <EmptyState mascot="happy"
          icon={<ClipboardList />}
          title="No quizzes yet"
          description="Generate a quiz from a topic, your notes, a PDF or a flashcard deck. You get your score, explanations and the topics to review."
          action={
            <Link href="/quizzes/new" className={buttonClass("primary")}>
              <Plus className="size-4" />
              Generate a quiz
            </Link>
          }
        />
      </Panel>
    );
  }

  return (
    <>
      <Trend points={trend} />
      <SectionTitle>Your quizzes</SectionTitle>
      <Panel className="divide-y divide-line overflow-hidden">
        {quizzes.map((q) => {
          const pct = q.best !== null && q.questions ? Math.round((q.best / q.questions) * 100) : null;
          return (
            <div key={q.id} className="flex items-center gap-3 px-4 py-3 hover:bg-hover/60">
              <Link href={`/quizzes/${q.id}`} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{q.title}</p>
                <p className="truncate text-xs text-muted">
                  {[q.subject, q.difficulty, plural(q.questions, "question"), q.created].filter(Boolean).join(" · ")}
                </p>
              </Link>
              {pct !== null ? (
                <Badge tone={scoreTone(pct)} className="tabular">
                  Best {pct}%
                </Badge>
              ) : (
                <Badge>Not taken</Badge>
              )}
              <Link href={`/quizzes/${q.id}`} className={cn(buttonClass("secondary", "sm"), "hidden sm:inline-flex")}>
                {q.attempts > 0 ? "Retake" : "Start"}
              </Link>
              <Menu
                trigger={
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${q.title}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              >
                <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleting(q)}>
                  Delete
                </MenuItem>
              </Menu>
            </div>
          );
        })}
      </Panel>
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.title ?? ""}?`}
        description="The quiz and every attempt at it are deleted. Study time already logged is kept."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            if (!deleting) return;
            const result = await deleteQuiz({ id: deleting.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Quiz deleted.");
            setDeleting(null);
          })
        }
      />
    </>
  );
}
