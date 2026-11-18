"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ClipboardCheck, MoreHorizontal, Trash2 } from "lucide-react";
import { deletePracticeTest } from "@/lib/actions/practice";
import { cn, plural } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { Menu, MenuItem } from "@/components/ui/menu";
import { EmptyState, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type Row = {
  id: string;
  title: string;
  questions: number;
  timeLimitMinutes: number | null;
  difficulty: string;
  createdAt: string;
  attempts: number;
  last: { score: number; total: number } | null;
  best: number | null;
};

export function PracticeList({ tests }: { tests: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const [, startTransition] = React.useTransition();

  if (tests.length === 0) {
    return (
      <Panel>
        <EmptyState
          mascot="happy"
          title="No practice tests yet"
          description="Make a mock exam from a topic, your notes or a PDF. It's the best way to find out what you really know before test day."
          action={
            <Link href="/practice/new" className={buttonClass("primary")}>
              Create your first test
            </Link>
          }
        />
      </Panel>
    );
  }

  return (
    <Panel className="overflow-hidden">
      <ul className="divide-y divide-line">
        {tests.map((t) => {
          const pct = t.last && t.last.total ? Math.round((t.last.score / t.last.total) * 100) : null;
          return (
            <li key={t.id} className="flex items-center gap-1 pr-2 transition-colors hover:bg-hover/50">
              <Link href={`/practice/${t.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                  <ClipboardCheck className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{t.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {plural(t.questions, "question")} · {t.timeLimitMinutes ? `${t.timeLimitMinutes} min` : "untimed"} · {t.difficulty}
                    {t.attempts ? ` · ${plural(t.attempts, "attempt")}` : " · not taken yet"}
                  </span>
                </span>
                {pct !== null ? (
                  <span
                    className={cn(
                      "tabular rounded-lg px-2 py-1 text-[13px] font-semibold",
                      pct >= 80 ? "bg-green-soft text-green" : pct >= 50 ? "bg-amber-soft text-amber" : "bg-red-soft text-red",
                    )}
                  >
                    {pct}%
                  </span>
                ) : null}
                <ChevronRight className="size-4 shrink-0 text-faint" />
              </Link>
              <Menu
                trigger={
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${t.title}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              >
                <MenuItem
                  icon={<Trash2 />}
                  danger
                  onSelect={() =>
                    startTransition(async () => {
                      const result = await deletePracticeTest({ id: t.id });
                      if (!result.ok) toast.error(result.error);
                      else router.refresh();
                    })
                  }
                >
                  Delete
                </MenuItem>
              </Menu>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
