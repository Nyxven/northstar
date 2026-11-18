import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheck,
  Check,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  FilePlus2,
  Flame,
  GraduationCap,
  Layers,
  ListPlus,
  MessageCircle,
  PenLine,
  Route,
  Sparkles,
  Timer,
} from "lucide-react";
import { DateChip } from "@/components/applications/browser";
import { CountUp, GoalRing, PriorityList, WeekBars } from "@/components/dashboard/widgets";
import { KIND_META } from "@/components/plans/meta";
import { buttonClass } from "@/components/ui/button";
import { MASCOT_NAME, Mascot, type MascotMood } from "@/components/ui/mascot";
import { EmptyState, Panel, SectionTitle } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { greetingName } from "@/lib/constants";
import { getDashboard } from "@/lib/dashboard";
import { formatDate, hourIn, timeAgo } from "@/lib/dates";
import { getTodayPlanItems } from "@/lib/plans";
import { syncReminders } from "@/lib/reminders";
import { formatMinutes, hostname, plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

function greeting(hour: number) {
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const QUICK_ACTIONS = [
  { href: "/applications?new=1", label: "Add application", icon: GraduationCap },
  { href: "/tasks", label: "Add task", icon: ListPlus },
  { href: "/documents?upload=1", label: "Upload document", icon: FilePlus2 },
  { href: "/focus", label: "Start Pomodoro", icon: Timer },
  { href: "/whiteboard", label: "Whiteboard", icon: PenLine },
  { href: "/practice/new", label: "Practice test", icon: ClipboardCheck },
  { href: "/flashcards?new=1", label: "Create flashcards", icon: Layers },
  { href: "/quizzes/new", label: "Generate quiz", icon: ClipboardList },
  { href: "/assistant", label: `Ask ${MASCOT_NAME}`, icon: MessageCircle },
];

export default async function DashboardPage() {
  const user = await requireOnboardedUser();
  /* Reminders are refreshed here as well as by the daily job, so they are never a day late. */
  await syncReminders(user).catch((error) => console.error("Reminder sync failed:", error));
  const [data, planToday] = await Promise.all([getDashboard(user), getTodayPlanItems(user.id, user.today)]);
  const planLeft = planToday.filter((i) => !i.doneAt).length;
  const { stats, study } = data;

  const summary = [
    stats.tasksToday > 0 ? `${plural(stats.tasksToday, "task")} due today` : null,
    stats.deadlines > 0 ? `${plural(stats.deadlines, "date")} coming up this month` : null,
  ].filter(Boolean);

  const statItems = [
    { label: "Applications", value: stats.applications, href: "/applications" },
    { label: "Scholarships", value: stats.scholarships, href: "/scholarships" },
    { label: "Exams ahead", value: stats.exams, href: "/applications" },
    { label: "Dates in 30 days", value: stats.deadlines, href: "/calendar" },
    { label: "Documents to prepare", value: stats.pendingDocuments, href: "/documents" },
    { label: "Tasks due today", value: stats.tasksToday, href: "/tasks" },
  ];

  /* What Lumi says on the dashboard, from the most to the least pressing. */
  const goalMet = study.todayMinutes >= study.goalMinutes && study.goalMinutes > 0;
  const lumi: { mood: MascotMood; line: string } =
    goalMet
      ? { mood: "happy", line: study.currentStreak > 1 ? `Goal done! That's a ${study.currentStreak}-day streak. 🔥` : "Daily goal done. Nice work!" }
      : planLeft > 0
        ? { mood: "happy", line: `${plural(planLeft, "study plan activity", "study plan activities")} today. Ready when you are!` }
      : stats.tasksToday > 0
        ? { mood: "idle", line: `${plural(stats.tasksToday, "task")} today. Let's start with the first one.` }
        : study.currentStreak > 0
          ? { mood: "idle", line: `Keep your ${plural(study.currentStreak, "day")} streak going today!` }
          : stats.applications + stats.scholarships === 0
            ? { mood: "happy", line: "Add your first school or scholarship and I'll track the dates." }
            : { mood: "happy", line: "A quiet day. Want a quick quiz to stay sharp?" };

  return (
    <>
      <header className="mb-7 flex items-start justify-between gap-4">
        <div className="min-w-0">
        <p className="text-[13px] text-muted">{formatDate(user.today, "long")}</p>
        <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
          {greeting(hourIn(user.timezone))}, <span className="font-display font-normal italic text-accent-text">{greetingName(user.displayName)}</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {summary.length > 0 ? `${summary.join(" · ")}.` : "Nothing urgent today. A good day to get ahead."}
        </p>
        </div>
        <Link
          href="/assistant"
          className="group hidden shrink-0 items-center gap-2.5 sm:flex"
          aria-label={`${lumi.line} Open ${MASCOT_NAME}, the study assistant`}
        >
          <span className="max-w-52 rounded-2xl rounded-br-md border border-line bg-surface px-3.5 py-2 text-[13px] leading-snug text-muted shadow-[var(--shadow)] transition-colors group-hover:border-line-strong group-hover:text-fg">
            {lumi.line}
          </span>
          <Mascot mood={lumi.mood} className="size-16" />
        </Link>
        <Link href="/assistant" className="shrink-0 sm:hidden" aria-label={`${lumi.line} Open ${MASCOT_NAME}, the study assistant`} title={lumi.line}>
          <Mascot mood={lumi.mood} className="size-12" />
        </Link>
      </header>

      <section aria-label="Overview" className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        {statItems.map((s) => (
          <Link key={s.label} href={s.href} className="bg-surface px-4 py-3.5 transition-colors duration-200 hover:bg-hover">
            <p className="text-2xl font-semibold leading-none tracking-tight">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1.5 text-xs text-muted">{s.label}</p>
          </Link>
        ))}
      </section>

      <nav aria-label="Quick actions" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {QUICK_ACTIONS.map((action) => (
          <Link key={action.label} href={action.href} className={buttonClass("outline", "sm", "bg-surface/60 text-muted hover:text-fg")}>
            <action.icon className="size-3.5" aria-hidden="true" />
            {action.label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section aria-labelledby="priorities-heading">
            <SectionTitle
              action={
                data.morePriorities > 0 ? (
                  <Link href="/tasks" className="text-xs text-muted hover:text-fg">
                    +{data.morePriorities} more
                  </Link>
                ) : null
              }
            >
              <span id="priorities-heading">Today&apos;s priorities</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {data.priorities.length === 0 ? (
                <EmptyState mascot="happy" icon={<CalendarCheck />} title="You are clear for today" description="No tasks, deadlines or review sessions need you right now." className="py-9" />
              ) : (
                <PriorityList priorities={data.priorities} />
              )}
            </Panel>
          </section>

          <section aria-labelledby="deadlines-heading">
            <SectionTitle
              action={
                <Link href="/calendar" className="text-xs text-muted hover:text-fg">
                  Open calendar
                </Link>
              }
            >
              <span id="deadlines-heading">Upcoming deadlines</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {data.deadlines.length === 0 ? (
                <EmptyState
                  icon={<GraduationCap />}
                  title={data.hasAnyApplication ? "No dates set yet" : "Start your tracker"}
                  description={
                    data.hasAnyApplication
                      ? "Add deadlines and exam dates to your applications once the schools announce them. Updates can help you spot them."
                      : "Add the universities, exams and scholarships you are aiming for and their dates will appear here in order."
                  }
                  action={
                    <Link href={data.hasAnyApplication ? "/updates" : "/applications?new=1"} className={buttonClass("secondary", "sm")}>
                      {data.hasAnyApplication ? "See admissions updates" : "Add an application"}
                    </Link>
                  }
                  className="py-9"
                />
              ) : (
                <ul className="divide-y divide-line">
                  {data.deadlines.map((d) => (
                    <li key={d.id}>
                      <Link href={d.href} className="flex items-center gap-4 px-4 py-3 transition-colors duration-200 hover:bg-hover/60">
                        <span className="w-11 shrink-0 text-center">
                          <span className="block text-[10px] font-medium uppercase tracking-wide text-faint">{formatDate(d.date, "short").split(" ")[0]}</span>
                          <span className="tabular block text-lg font-semibold leading-tight">{Number(d.date.slice(8))}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium">{d.title}</span>
                          <span className="block truncate text-xs text-muted">{d.label}</span>
                        </span>
                        <DateChip date={d.date} today={user.today} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>
        </div>

        <div className="space-y-8">
          {planToday.length > 0 ? (
            <section aria-labelledby="plan-heading">
              <SectionTitle
                action={
                  <Link href={`/plans/${planToday[0]?.planId}`} className="text-xs text-muted hover:text-fg">
                    Open plan
                  </Link>
                }
              >
                <span id="plan-heading">Today&apos;s study plan</span>
              </SectionTitle>
              <Panel className="overflow-hidden">
                <ul className="divide-y divide-line">
                  {planToday.map((item) => {
                    const meta = KIND_META[item.kind] ?? KIND_META.review;
                    const Icon = meta?.icon ?? Route;
                    return (
                      <li key={item.id}>
                        <Link href={`/plans/${item.planId}`} className="flex items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-hover/60">
                          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta?.tone ?? ""}`}>
                            {item.doneAt ? <Check className="size-4" /> : <Icon className="size-4" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-[13.5px] font-medium ${item.doneAt ? "text-muted line-through" : ""}`}>{item.title}</span>
                            <span className="block truncate text-xs text-muted">
                              {item.planTitle} · {item.minutes} min
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            </section>
          ) : null}
          <section aria-labelledby="study-heading">
            <SectionTitle
              action={
                <Link href="/study" className="text-xs text-muted hover:text-fg">
                  Study tracker
                </Link>
              }
            >
              <span id="study-heading">Study</span>
            </SectionTitle>
            <Panel className="p-4">
              <div className="flex items-center gap-4">
                <GoalRing minutes={study.todayMinutes} goal={study.goalMinutes} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <Flame className={study.currentStreak > 0 ? "size-4 text-amber" : "size-4 text-faint"} aria-hidden="true" />
                    {study.currentStreak > 0 ? `${plural(study.currentStreak, "day")} streak` : "No streak yet"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {study.todayCounts
                      ? "Today is counted. Nice work."
                      : study.currentStreak > 0
                        ? "Study 10 minutes today to keep it going."
                        : "Study 10 minutes to start one."}
                  </p>
                  <Link href="/focus" className={buttonClass("primary", "sm", "mt-3")}>
                    <Timer className="size-3.5" />
                    Start focusing
                  </Link>
                </div>
              </div>
              <div className="mt-5 border-t border-line pt-4">
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs text-muted">This week</p>
                  <p className="text-xs">
                    <span className="font-semibold">{formatMinutes(study.weekMinutes)}</span>
                    <span className="text-muted"> · {plural(study.sessionsThisWeek, "session")}</span>
                  </p>
                </div>
                <WeekBars week={study.week} goal={study.goalMinutes} today={user.today} />
              </div>
              {data.weekSubjects.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-4">
                  {data.weekSubjects.slice(0, 5).map((s) => (
                    <span key={s.name} className="inline-flex h-6 items-center gap-1.5 rounded-md bg-hover px-2 text-[11px] text-muted">
                      {s.name}
                      <span className="text-faint">{formatMinutes(s.minutes)}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </Panel>
          </section>

          <section aria-labelledby="updates-heading">
            <SectionTitle
              action={
                <Link href="/updates" className="text-xs text-muted hover:text-fg">
                  All updates
                </Link>
              }
            >
              <span id="updates-heading">New admissions updates</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {data.updates.length === 0 ? (
                <EmptyState icon={<Sparkles />} title="No new updates" description="Official admissions and scholarship announcements are checked every day." className="py-8" />
              ) : (
                <ul className="divide-y divide-line">
                  {data.updates.map((u) => (
                    <li key={u.id}>
                      <Link href="/updates" className="block px-4 py-3 transition-colors duration-200 hover:bg-hover/60">
                        <span className="line-clamp-2 text-[13.5px] font-medium leading-snug">{u.title}</span>
                        <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                          {u.institution} · {hostname(u.sourceUrl)} · {timeAgo(u.firstSeenAt)}
                          <ExternalLink className="size-3 text-faint" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>
        </div>
      </div>
    </>
  );
}
