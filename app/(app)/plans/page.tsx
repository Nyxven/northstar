import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { KIND_META } from "@/components/plans/meta";
import { buttonClass } from "@/components/ui/button";
import { Mascot } from "@/components/ui/mascot";
import { Badge, EmptyState, PageHeader, Panel } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { daysBetween, formatDate, relativeDay } from "@/lib/dates";
import { getPlans } from "@/lib/plans";
import { plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Study plans" };

export default async function PlansPage() {
  const user = await requireOnboardedUser();
  const plans = await getPlans(user.id);
  const active = plans.filter((p) => p.status === "active");
  const archived = plans.filter((p) => p.status !== "active");

  return (
    <>
      <PageHeader
        title="Study plans"
        description="A day-by-day plan built around your exam: lessons on the whiteboard, flashcards, quizzes, recall and practice tests."
        actions={
          <Link href="/plans/new" className={buttonClass("primary")}>
            <Plus className="size-4" />
            New study plan
          </Link>
        }
      />

      {plans.length === 0 ? (
        <Panel>
          <EmptyState
            mascot="happy"
            title="No study plans yet"
            description="Tell Lumi what your exam is and when. You'll get exactly what to do each day, and it adapts if you miss a day."
            action={
              <Link href="/plans/new" className={buttonClass("primary")}>
                Make my first plan
              </Link>
            }
          />
        </Panel>
      ) : null}

      {active.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {active.map((plan) => {
            const pct = plan.total ? Math.round((plan.done / plan.total) * 100) : 0;
            const daysLeft = plan.examDate ? daysBetween(user.today, plan.examDate) : null;
            const next = plan.next;
            const meta = next ? (KIND_META[next.kind] ?? KIND_META.review) : null;
            const Icon = meta?.icon;
            return (
              <Link key={plan.id} href={`/plans/${plan.id}`} className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold tracking-tight">{plan.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {plan.examDate ? `${formatDate(plan.examDate, "weekday")} · ` : ""}
                      {plural(plan.total, "activity", "activities")}
                    </p>
                  </div>
                  {daysLeft !== null ? (
                    <Badge tone={daysLeft <= 3 ? "amber" : "blue"}>{daysLeft > 0 ? `${plural(daysLeft, "day")} left` : daysLeft === 0 ? "Exam today" : "Exam passed"}</Badge>
                  ) : (
                    <Badge>No exam date</Badge>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-hover">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="tabular text-xs font-semibold text-muted">{pct}%</span>
                </div>
                {next && meta && Icon ? (
                  <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-bg/60 px-3 py-2.5">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta.tone}`}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{next.title}</span>
                      <span className="block text-[11.5px] text-muted">Next · {relativeDay(next.date, user.today)}</span>
                    </span>
                    <ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" />
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-2 text-[13px] text-muted">
                    <Mascot mood="happy" className="size-7" />
                    All done. Great job!
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      ) : null}

      {archived.length ? (
        <>
          <h2 className="mb-3 mt-8 text-[13px] font-semibold text-muted">Past plans</h2>
          <Panel className="overflow-hidden">
            <ul className="divide-y divide-line">
              {archived.map((plan) => (
                <li key={plan.id}>
                  <Link href={`/plans/${plan.id}`} className="flex items-center gap-3 px-4 py-3 text-[13.5px] transition-colors hover:bg-hover/50">
                    <span className="min-w-0 flex-1 truncate font-medium">{plan.title}</span>
                    <span className="tabular text-xs text-muted">
                      {plan.done}/{plan.total} done
                    </span>
                    <ChevronRight className="size-4 text-faint" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      ) : null}
    </>
  );
}
