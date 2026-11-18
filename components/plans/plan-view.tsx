"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, ArrowLeft, CalendarClock, Check, ChevronDown, Clock, MoreHorizontal, Play, Trash2 } from "lucide-react";
import { deletePlan, reschedulePlan, setPlanItemDone, setPlanStatus } from "@/lib/actions/plans";
import { runAiTask } from "@/lib/ai-task";
import { daysBetween, formatDate, relativeDay } from "@/lib/dates";
import type { PlanTopic } from "@/lib/db/schema";
import { cn, plural } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Mascot, type MascotMood } from "@/components/ui/mascot";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Badge, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { KIND_META, MASTERY_META } from "./meta";

export type PlanItemRow = {
  id: string;
  date: string;
  topic: string;
  kind: string;
  title: string;
  detail: string | null;
  minutes: number;
  link: string | null;
  done: boolean;
};

type Plan = {
  id: string;
  title: string;
  subject: string | null;
  examDate: string | null;
  status: string;
  topics: PlanTopic[];
};

/** Where an activity happens. Lessons and recall need nothing prepared, so they link straight there. */
function directLink(item: PlanItemRow) {
  if (item.kind === "learn") {
    return `/whiteboard?ask=${encodeURIComponent(`Teach me: ${item.title}. ${item.detail ?? ""} (Topic: ${item.topic})`.slice(0, 1500))}&plan=${item.id}`;
  }
  if (item.kind === "review") {
    const ask = `Help me recall "${item.topic}" from memory. Ask me 3 short questions one at a time, wait for my answer each time, then tell me what I got right and what I missed. ${item.detail ?? ""}`;
    return `/assistant?ask=${encodeURIComponent(ask.slice(0, 1500))}&plan=${item.id}`;
  }
  return item.link;
}

export function PlanView({ plan, items, today }: { plan: Plan; items: PlanItemRow[]; today: string }) {
  const router = useRouter();
  const toast = useToast();
  const [starting, setStarting] = React.useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [showEarlier, setShowEarlier] = React.useState(false);
  const [optimistic, setOptimistic] = React.useState<Record<string, boolean>>({});
  const [pending, startTransition] = React.useTransition();

  const rows = items.map((i) => (i.id in optimistic ? { ...i, done: optimistic[i.id] as boolean } : i));
  const done = rows.filter((i) => i.done).length;
  const pct = rows.length ? Math.round((done / rows.length) * 100) : 0;
  const todays = rows.filter((i) => i.date === today);
  const missed = rows.filter((i) => i.date < today && !i.done);
  const earlier = rows.filter((i) => i.date < today);
  const upcoming = rows.filter((i) => i.date > today);
  const daysLeft = plan.examDate ? daysBetween(today, plan.examDate) : null;
  const todayLeft = todays.filter((i) => !i.done);
  const finished = rows.length > 0 && done === rows.length;

  const lumi: { mood: MascotMood; line: string } = finished
    ? { mood: "happy", line: "You finished the whole plan. Amazing work! Take one more practice test the day before your exam." }
    : missed.length > 0
      ? { mood: "oops", line: `${plural(missed.length, "activity", "activities")} slipped by. No stress: I can move them onto your next study days.` }
      : todays.length === 0
        ? { mood: "idle", line: upcoming[0] ? `Nothing planned today. Next up ${relativeDay(upcoming[0].date, today).toLowerCase()}: ${upcoming[0].title}.` : "Nothing planned today." }
        : todayLeft.length === 0
          ? { mood: "happy", line: "Today's done! Rest up, the next session will feel easier." }
          : {
              mood: "happy",
              line: `Today: ${plural(todayLeft.length, "activity", "activities")}, about ${todayLeft.reduce((s, i) => s + i.minutes, 0)} minutes. Let's go!`,
            };

  async function start(item: PlanItemRow) {
    const direct = directLink(item);
    if (direct) return router.push(direct);
    setStarting(item.id);
    const result = await runAiTask("planActivity", { itemId: item.id });
    setStarting(null);
    if (!result.ok) return toast.error(result.error);
    router.push(result.data.link);
  }

  function toggle(item: PlanItemRow) {
    const next = !item.done;
    setOptimistic((o) => ({ ...o, [item.id]: next }));
    if (next && rows.filter((i) => !i.done).length === 1) fireConfetti();
    startTransition(async () => {
      const result = await setPlanItemDone({ itemId: item.id, done: next });
      if (!result.ok) {
        setOptimistic((o) => ({ ...o, [item.id]: !next }));
        toast.error(result.error);
      }
      router.refresh();
    });
  }

  function reschedule() {
    startTransition(async () => {
      const result = await reschedulePlan({ planId: plan.id });
      if (!result.ok) return toast.error(result.error);
      toast.success(result.data.moved ? `Moved ${plural(result.data.moved, "activity", "activities")} to your next study days.` : "Nothing to move.");
      router.refresh();
    });
  }

  const groups = new Map<string, PlanItemRow[]>();
  for (const item of upcoming) groups.set(item.date, [...(groups.get(item.date) ?? []), item]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/plans" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Study plans
      </Link>

      <Panel className="relative overflow-hidden p-5 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 size-56 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <ProgressRing pct={pct} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-[22px] font-semibold leading-tight tracking-tight">{plan.title}</h1>
              <Menu
                trigger={
                  <Button variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Plan actions">
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              >
                <MenuItem icon={<CalendarClock />} onSelect={reschedule}>
                  Move missed activities
                </MenuItem>
                <MenuItem
                  icon={plan.status === "active" ? <Archive /> : <ArchiveRestore />}
                  onSelect={() =>
                    startTransition(async () => {
                      const result = await setPlanStatus({ planId: plan.id, status: plan.status === "active" ? "archived" : "active" });
                      if (!result.ok) return toast.error(result.error);
                      router.refresh();
                    })
                  }
                >
                  {plan.status === "active" ? "Archive plan" : "Restore plan"}
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleteOpen(true)}>
                  Delete plan
                </MenuItem>
              </Menu>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
              {plan.examDate ? (
                <Badge tone={daysLeft !== null && daysLeft <= 3 ? "amber" : "blue"}>
                  {daysLeft === null ? "" : daysLeft > 0 ? `Exam in ${plural(daysLeft, "day")}` : daysLeft === 0 ? "Exam today" : "Exam passed"}
                </Badge>
              ) : (
                <Badge>No exam date</Badge>
              )}
              {plan.examDate ? <span>{formatDate(plan.examDate, "weekday")}</span> : null}
              {plan.subject ? <span>· {plan.subject}</span> : null}
              {plan.status === "archived" ? <Badge tone="amber">Archived</Badge> : null}
            </div>
            <p className="tabular mt-2 text-[13px] text-muted">
              {done} of {plural(rows.length, "activity", "activities")} done
            </p>
          </div>
        </div>
      </Panel>

      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 pr-4">
        <Mascot mood={lumi.mood} className="size-12 shrink-0" />
        <p className="flex-1 text-[13.5px]">{lumi.line}</p>
        {missed.length > 0 ? (
          <Button variant="primary" size="sm" onClick={reschedule} loading={pending}>
            Move them
          </Button>
        ) : null}
      </div>

      <section className="mt-6">
        <h2 className="mb-3 text-[15px] font-semibold tracking-tight">
          Today <span className="ml-1 font-normal text-muted">{formatDate(today, "weekday")}</span>
        </h2>
        {todays.length ? (
          <div className="space-y-2.5">
            {todays.map((item) => (
              <ActivityCard key={item.id} item={item} big onStart={() => void start(item)} onToggle={() => toggle(item)} starting={starting === item.id} />
            ))}
          </div>
        ) : (
          <Panel className="p-5 text-center text-[13px] text-muted">No activities today. Enjoy the break, or get ahead with the next one below.</Panel>
        )}
      </section>

      {plan.topics.length ? (
        <section className="mt-8">
          <h2 className="mb-3 text-[15px] font-semibold tracking-tight">Topics</h2>
          <Panel className="grid gap-px overflow-hidden bg-line sm:grid-cols-2">
            {plan.topics.map((t) => {
              const meta = MASTERY_META[t.mastery] ?? MASTERY_META[0];
              return (
                <div key={t.name} className="bg-surface px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13.5px] font-medium">{t.name}</p>
                    <span className={cn("shrink-0 text-[11.5px] font-semibold", meta.text)}>{meta.label}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1" aria-hidden="true">
                    {[1, 2, 3].map((level) => (
                      <span key={level} className={cn("h-1.5 rounded-full", t.mastery >= level ? meta.bar : "bg-hover")} />
                    ))}
                  </div>
                  {t.summary ? <p className="mt-2 line-clamp-2 text-xs text-muted">{t.summary}</p> : null}
                </div>
              );
            })}
          </Panel>
          <p className="mt-2 text-xs text-faint">Mastery grows as you finish activities, and follows your quiz and practice test scores.</p>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="mb-3 text-[15px] font-semibold tracking-tight">Coming up</h2>
        {groups.size === 0 ? (
          <Panel className="p-5 text-center text-[13px] text-muted">{finished ? "Everything's done." : "Nothing else scheduled."}</Panel>
        ) : (
          <div className="space-y-5">
            {[...groups].map(([date, list]) => (
              <div key={date}>
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-faint">
                  {relativeDay(date, today) === "Tomorrow" ? "Tomorrow" : formatDate(date, "weekday")}
                  <span className="ml-2 font-normal normal-case tracking-normal">{relativeDay(date, today) === "Tomorrow" ? formatDate(date, "weekday") : relativeDay(date, today)}</span>
                </p>
                <div className="space-y-2">
                  {list.map((item) => (
                    <ActivityCard key={item.id} item={item} onStart={() => void start(item)} onToggle={() => toggle(item)} starting={starting === item.id} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {earlier.length ? (
        <section className="mt-8">
          <button type="button" onClick={() => setShowEarlier(!showEarlier)} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-fg" aria-expanded={showEarlier}>
            <ChevronDown className={cn("size-4 transition-transform", showEarlier && "rotate-180")} />
            Earlier ({earlier.filter((i) => i.done).length} done{missed.length ? `, ${missed.length} missed` : ""})
          </button>
          {showEarlier ? (
            <div className="space-y-2">
              {earlier.map((item) => (
                <ActivityCard key={item.id} item={item} missed={!item.done} onStart={() => void start(item)} onToggle={() => toggle(item)} starting={starting === item.id} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${plan.title}?`}
        description="The plan and its schedule are deleted. Decks, quizzes and practice tests it created are kept."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deletePlan({ planId: plan.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Plan deleted.");
            router.replace("/plans");
          })
        }
      />
    </div>
  );
}

function ActivityCard({
  item,
  big,
  missed,
  starting,
  onStart,
  onToggle,
}: {
  item: PlanItemRow;
  big?: boolean;
  missed?: boolean;
  starting?: boolean;
  onStart: () => void;
  onToggle: () => void;
}) {
  const meta = KIND_META[item.kind] ?? KIND_META.review!;
  const Icon = meta.icon;
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border bg-surface transition-colors",
        big ? "p-4" : "px-3.5 py-3",
        item.done ? "border-line opacity-70" : missed ? "border-red/30" : "border-line hover:border-line-strong",
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={item.done}
        aria-label={item.done ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
        onClick={onToggle}
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors",
          item.done ? "border-green bg-green text-white" : "border-line-strong hover:border-accent",
        )}
      >
        {item.done ? <Check className="size-3.5" strokeWidth={3} /> : null}
      </button>
      <span className={cn("grid shrink-0 place-items-center rounded-xl", big ? "size-11" : "size-9", meta.tone)}>
        <Icon className={big ? "size-5" : "size-4"} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium", big ? "text-[14.5px]" : "text-[13.5px]", item.done && "line-through decoration-faint")}>{item.title}</p>
        <p className="truncate text-xs text-muted">
          {meta.label} · {item.topic} ·{" "}
          <span className="inline-flex items-center gap-0.5">
            <Clock className="inline size-3" />
            {item.minutes} min
          </span>
          {missed ? <span className="text-red"> · missed</span> : null}
        </p>
        {big && item.detail ? <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{item.detail}</p> : null}
      </div>
      {!item.done ? (
        <Button variant={big ? "primary" : "secondary"} size="sm" onClick={onStart} loading={starting} className="shrink-0">
          {starting ? null : <Play className="size-3.5" fill="currentColor" />}
          <span className="hidden sm:inline">{starting ? "Preparing…" : item.link ? "Continue" : meta.action}</span>
        </Button>
      ) : null}
    </div>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--hover)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 0.8s var(--ease-out-soft)" }}
        />
      </svg>
      <span className="tabular absolute inset-0 grid place-items-center text-[13px] font-semibold">{pct}%</span>
    </div>
  );
}
