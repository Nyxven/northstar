"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, Flame, MoreHorizontal, Pencil, Plus, Target, Timer, Trash2, Trophy } from "lucide-react";
import { updateStudyPreferences } from "@/lib/actions/profile";
import { addTopic, deleteStudySession, deleteSubject, deleteTopic, logStudySession, saveSubject, setTopicStatus } from "@/lib/actions/study";
import { SUBJECT_COLORS, TOPIC_STATUSES } from "@/lib/constants";
import { formatDate, relativeDay } from "@/lib/dates";
import type { StudyOverview } from "@/lib/study";
import { cn, formatMinutes, plural } from "@/lib/utils";
import { GoalRing, WeekBars } from "@/components/dashboard/widgets";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { EmptyState, Panel, Progress, SectionTitle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type SubjectRow = {
  id: string;
  name: string;
  color: string;
  minutes: number;
  topics: { id: string; name: string; status: string }[];
};
export type SessionRow = {
  id: string;
  kind: string;
  minutes: number;
  localDate: string;
  note: string | null;
  subject: string | null;
  topic: string | null;
};

export const SUBJECT_DOT: Record<string, string> = {
  blue: "bg-[#5b8ef0]",
  sky: "bg-[#38b6e8]",
  teal: "bg-[#2fb7a5]",
  green: "bg-[#4cc38a]",
  amber: "bg-[#e5b356]",
  rose: "bg-[#ee7b93]",
  violet: "bg-[#9a86f2]",
};

const KIND_LABEL: Record<string, string> = { pomodoro: "Focus timer", manual: "Logged review", flashcards: "Flashcards", quiz: "Quiz" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 26 weeks of activity. Colour saturates at the daily goal: studying far past it does not look "better". */
function Heatmap({ days, goal, today }: { days: StudyOverview["days"]; goal: number; today: string }) {
  const weeks: StudyOverview["days"][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const level = (minutes: number) => (minutes <= 0 ? 0 : minutes < 10 ? 1 : minutes < goal * 0.6 ? 2 : minutes < goal ? 3 : 4);
  const shades = ["bg-hover", "bg-accent/25", "bg-accent/45", "bg-accent/70", "bg-accent"];
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex min-w-max gap-[3px]" role="img" aria-label="Study activity for the last 26 weeks">
        {weeks.map((week, w) => (
          <div key={w} className="flex flex-col gap-[3px]">
            {week.map((day) => (
              <span
                key={day.date}
                title={`${formatDate(day.date)}: ${day.minutes ? formatMinutes(day.minutes) : "no study logged"}`}
                className={cn("size-[11px] rounded-[3px]", shades[level(day.minutes)], day.date === today && "ring-1 ring-fg/40")}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-faint">
        Less
        {shades.map((s) => (
          <span key={s} className={cn("size-[10px] rounded-[3px]", s)} />
        ))}
        Goal reached
      </div>
    </div>
  );
}

export function StudyTracker({
  overview,
  subjects,
  sessions,
  studyDays,
  today,
}: {
  overview: StudyOverview;
  subjects: SubjectRow[];
  sessions: SessionRow[];
  studyDays: number[];
  today: string;
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [expanded, setExpanded] = React.useState<string | null>(subjects[0]?.id ?? null);
  const [subjectDialog, setSubjectDialog] = React.useState<{ subject: SubjectRow | null } | null>(null);
  const [deletingSubject, setDeletingSubject] = React.useState<SubjectRow | null>(null);
  const [logOpen, setLogOpen] = React.useState(false);
  const [goalOpen, setGoalOpen] = React.useState(false);
  const [topicDraft, setTopicDraft] = React.useState("");

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) return toast.error(result.error ?? "Something went wrong.");
      if (success) toast.success(success);
    });

  const stats = [
    { icon: Flame, label: "Current streak", value: plural(overview.currentStreak, "day"), tone: overview.currentStreak > 0 ? "text-amber" : "text-faint" },
    { icon: Trophy, label: "Longest streak", value: plural(overview.longestStreak, "day"), tone: "text-faint" },
    { icon: Timer, label: "This week", value: formatMinutes(overview.weekMinutes), tone: "text-faint" },
    { icon: BookOpen, label: "Sessions this week", value: String(overview.sessionsThisWeek), tone: "text-faint" },
  ];

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
        <Panel className="flex items-center gap-5 p-5">
          <GoalRing minutes={overview.todayMinutes} goal={overview.goalMinutes} size={104} />
          <div>
            <p className="text-sm font-semibold">Today</p>
            <p className="mt-0.5 max-w-44 text-xs text-muted">
              {overview.todayMinutes >= overview.goalMinutes
                ? "Goal reached. Rest is part of the plan."
                : overview.todayCounts
                  ? "Today already counts toward your streak."
                  : "10 minutes is enough to count today."}
            </p>
            <button type="button" onClick={() => setGoalOpen(true)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline">
              <Target className="size-3" />
              Goal: {formatMinutes(overview.goalMinutes)} · {studyDays.length === 0 || studyDays.length === 7 ? "every day" : studyDays.map((d) => DAYS[d]).join(", ")}
            </button>
          </div>
        </Panel>
        <Panel className="grid grid-cols-2 gap-px overflow-hidden bg-line sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-surface p-4">
              <s.icon className={cn("size-4", s.tone)} aria-hidden="true" />
              <p className="mt-2.5 text-lg font-semibold leading-none tracking-tight">{s.value}</p>
              <p className="mt-1.5 text-xs text-muted">{s.label}</p>
            </div>
          ))}
        </Panel>
      </div>

      <div className="mt-8 grid gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section aria-labelledby="subjects-heading">
            <SectionTitle
              action={
                <Button variant="ghost" size="sm" className="-mr-2" onClick={() => setSubjectDialog({ subject: null })}>
                  <Plus className="size-4" />
                  Subject
                </Button>
              }
            >
              <span id="subjects-heading">Subjects and topics</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {subjects.length === 0 ? (
                <EmptyState mascot="idle"
                  icon={<BookOpen />}
                  title="No subjects yet"
                  description="Add the subjects your entrance exams cover, then break each into topics you can tick off as you review."
                  action={
                    <Button variant="primary" onClick={() => setSubjectDialog({ subject: null })}>
                      <Plus className="size-4" />
                      Add a subject
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-line">
                  {subjects.map((subject) => {
                    const open = expanded === subject.id;
                    const mastered = subject.topics.filter((t) => t.status === "mastered").length;
                    const started = subject.topics.filter((t) => t.status !== "not_started").length;
                    return (
                      <li key={subject.id}>
                        <div className="flex items-center gap-3 px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setExpanded(open ? null : subject.id);
                              setTopicDraft("");
                            }}
                            aria-expanded={open}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <span className={cn("size-2.5 shrink-0 rounded-full", SUBJECT_DOT[subject.color] ?? "bg-accent")} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{subject.name}</span>
                              <span className="block text-xs text-muted">
                                {subject.topics.length === 0 ? "No topics yet" : `${mastered}/${subject.topics.length} topics confident`}
                                {subject.minutes > 0 ? ` · ${formatMinutes(subject.minutes)} studied` : ""}
                              </span>
                            </span>
                            {subject.topics.length > 0 ? (
                              <Progress value={(mastered / subject.topics.length) * 100} tone="green" className="hidden w-20 sm:block" label={`${subject.name} progress`} />
                            ) : null}
                            <ChevronDown className={cn("size-4 shrink-0 text-faint transition-transform duration-200", open && "rotate-180")} />
                          </button>
                          <Menu
                            trigger={
                              <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${subject.name}`}>
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          >
                            <MenuItem icon={<Pencil />} onSelect={() => setSubjectDialog({ subject })}>
                              Rename
                            </MenuItem>
                            <MenuSeparator />
                            <MenuItem icon={<Trash2 />} danger onSelect={() => setDeletingSubject(subject)}>
                              Delete subject
                            </MenuItem>
                          </Menu>
                        </div>
                        {open ? (
                          <div className="animate-fade-in border-t border-line bg-bg/40 px-4 py-3">
                            {subject.topics.length > 0 ? (
                              <ul className="mb-3 space-y-1.5">
                                {subject.topics.map((topic) => (
                                  <li key={topic.id} className="flex items-center gap-2">
                                    <span className={cn("min-w-0 flex-1 truncate text-[13.5px]", topic.status === "mastered" && "text-muted")}>{topic.name}</span>
                                    <Select
                                      value={topic.status}
                                      onChange={(e) => {
                                        const status = e.target.value as (typeof TOPIC_STATUSES)[number]["value"];
                                        if (status === "mastered" && started > 0 && mastered + 1 === subject.topics.length) fireConfetti();
                                        run(() => setTopicStatus({ id: topic.id, status }));
                                      }}
                                      aria-label={`Progress on ${topic.name}`}
                                      className={cn("w-32 [&_select]:h-8 [&_select]:text-xs", topic.status === "mastered" && "[&_select]:text-green")}
                                    >
                                      {TOPIC_STATUSES.map((s) => (
                                        <option key={s.value} value={s.value}>
                                          {s.label}
                                        </option>
                                      ))}
                                    </Select>
                                    <Button variant="ghost" size="icon" className="size-8" aria-label={`Delete topic ${topic.name}`} onClick={() => run(() => deleteTopic({ id: topic.id }))}>
                                      <Trash2 className="size-3.5" />
                                    </Button>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            <form
                              className="flex gap-2"
                              onSubmit={(e) => {
                                e.preventDefault();
                                const name = topicDraft.trim();
                                if (!name) return;
                                setTopicDraft("");
                                run(() => addTopic({ subjectId: subject.id, name }));
                              }}
                            >
                              <Input value={topicDraft} onChange={(e) => setTopicDraft(e.target.value)} placeholder="Add a topic, e.g. Quadratic equations" aria-label={`New topic for ${subject.name}`} maxLength={100} className="h-9" />
                              <Button type="submit" variant="secondary" className="h-9" disabled={!topicDraft.trim()}>
                                Add
                              </Button>
                            </form>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </section>

          <section aria-labelledby="history-heading">
            <SectionTitle>
              <span id="history-heading">Study history</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {sessions.length === 0 ? (
                <EmptyState icon={<Timer />} title="No sessions yet" description="Finish a focus session, study a flashcard deck, take a quiz or log a review and it will appear here." className="py-9" />
              ) : (
                <ul className="divide-y divide-line">
                  {sessions.map((s) => (
                    <li key={s.id} className="group flex items-center gap-3 px-4 py-2.5">
                      <span className="tabular w-14 shrink-0 text-sm font-semibold">{formatMinutes(s.minutes)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px]">{[s.subject, s.topic].filter(Boolean).join(" · ") || KIND_LABEL[s.kind] || "Study"}</span>
                        <span className="block truncate text-xs text-muted">
                          {[KIND_LABEL[s.kind], s.localDate === today ? "Today" : `${formatDate(s.localDate, "short")} (${relativeDay(s.localDate, today).replace(" overdue", " ago")})`, s.note].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 opacity-60 hover:opacity-100"
                        aria-label="Delete this session"
                        disabled={pending}
                        onClick={() => run(() => deleteStudySession({ id: s.id }), "Session removed.")}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>
        </div>

        <div className="space-y-8">
          <section aria-labelledby="week-heading">
            <SectionTitle
              action={
                <Button variant="ghost" size="sm" className="-mr-2" onClick={() => setLogOpen(true)}>
                  <Plus className="size-4" />
                  Log a session
                </Button>
              }
            >
              <span id="week-heading">This week</span>
            </SectionTitle>
            <Panel className="p-4">
              <WeekBars week={overview.week} goal={overview.goalMinutes} today={today} />
              <div className="mt-4 flex gap-2 border-t border-line pt-4">
                <Link href="/focus" className={buttonClass("primary", "sm", "flex-1")}>
                  <Timer className="size-3.5" />
                  Start focusing
                </Link>
                <Link href="/flashcards" className={buttonClass("secondary", "sm", "flex-1")}>
                  Review flashcards
                </Link>
              </div>
            </Panel>
          </section>

          <section aria-labelledby="heatmap-heading">
            <SectionTitle>
              <span id="heatmap-heading">Last 6 months</span>
            </SectionTitle>
            <Panel className="p-4">
              <Heatmap days={overview.days} goal={overview.goalMinutes} today={today} />
            </Panel>
            <p className="mt-2 text-xs text-faint">
              Streaks count days with at least 10 minutes of study. Rest days you did not plan to study never break a streak.
            </p>
          </section>
        </div>
      </div>

      <SubjectDialog state={subjectDialog} onClose={() => setSubjectDialog(null)} />
      <LogDialog open={logOpen} onOpenChange={setLogOpen} subjects={subjects} />
      <GoalDialog open={goalOpen} onOpenChange={setGoalOpen} goal={overview.goalMinutes} studyDays={studyDays} />
      <ConfirmDialog
        open={Boolean(deletingSubject)}
        onOpenChange={(open) => !open && setDeletingSubject(null)}
        title={`Delete ${deletingSubject?.name ?? ""}?`}
        description="Its topics are deleted too. Study time you already logged is kept in your history."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            if (!deletingSubject) return;
            const result = await deleteSubject({ id: deletingSubject.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Subject deleted.");
            setDeletingSubject(null);
          })
        }
      />
    </>
  );
}

function SubjectDialog({ state, onClose }: { state: { subject: SubjectRow | null } | null; onClose: () => void }) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [color, setColor] = React.useState<(typeof SUBJECT_COLORS)[number]>("blue");
  const [error, setError] = React.useState<string | null>(null);
  const subject = state?.subject ?? null;

  React.useEffect(() => {
    if (state) {
      setError(null);
      setColor((state.subject?.color as (typeof SUBJECT_COLORS)[number]) ?? "blue");
    }
  }, [state]);

  return (
    <Dialog
      open={Boolean(state)}
      onOpenChange={(open) => !open && onClose()}
      title={subject ? "Edit subject" : "New subject"}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="subject-form" variant="primary" loading={pending}>
            Save
          </Button>
        </>
      }
    >
      <form
        id="subject-form"
        key={subject?.id ?? "new"}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(new FormData(e.currentTarget).get("name") ?? "");
          setError(null);
          startTransition(async () => {
            const result = await saveSubject({ id: subject?.id, name, color });
            if (!result.ok) return setError(result.error);
            toast.success(subject ? "Subject updated." : "Subject added.");
            onClose();
          });
        }}
      >
        <Field label="Name" htmlFor="subject-name" error={error}>
          <Input id="subject-name" name="name" defaultValue={subject?.name ?? ""} maxLength={60} required autoFocus placeholder="e.g. Physics" />
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-medium">Colour</p>
          <div role="radiogroup" aria-label="Subject colour" className="flex gap-2">
            {SUBJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={c}
                onClick={() => setColor(c)}
                className={cn("size-7 rounded-full transition-transform duration-200", SUBJECT_DOT[c], color === c ? "scale-110 ring-2 ring-fg ring-offset-2 ring-offset-surface" : "opacity-70 hover:opacity-100")}
              />
            ))}
          </div>
        </div>
      </form>
    </Dialog>
  );
}

function LogDialog({ open, onOpenChange, subjects }: { open: boolean; onOpenChange: (open: boolean) => void; subjects: SubjectRow[] }) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [subjectId, setSubjectId] = React.useState("");
  const topics = subjects.find((s) => s.id === subjectId)?.topics ?? [];

  React.useEffect(() => {
    if (open) {
      setError(null);
      setSubjectId("");
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Log a study session"
      description="For review you did away from the timer. It counts toward today."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="log-form" variant="primary" loading={pending}>
            Log session
          </Button>
        </>
      }
    >
      <form
        id="log-form"
        key={String(open)}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const minutes = Number(form.get("minutes"));
          setError(null);
          if (!Number.isFinite(minutes) || minutes < 1) return setError("Enter how many minutes you studied.");
          startTransition(async () => {
            const result = await logStudySession({
              kind: "manual",
              minutes,
              subjectId: subjectId || null,
              topicId: String(form.get("topicId") ?? "") || null,
              note: String(form.get("note") ?? "").trim() || null,
            });
            if (!result.ok) return setError(result.error);
            if (result.data.goalReached) fireConfetti();
            toast.success(
              result.data.goalReached
                ? "Daily goal reached. Well done."
                : result.data.streakExtended
                  ? `Logged. Streak: ${plural(result.data.streak, "day")}.`
                  : "Session logged.",
            );
            onOpenChange(false);
          });
        }}
      >
        <Field label="Minutes studied" htmlFor="log-minutes" error={error}>
          <Input id="log-minutes" name="minutes" type="number" inputMode="numeric" min={1} max={600} defaultValue={30} required autoFocus />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Subject" htmlFor="log-subject" optional>
            <Select id="log-subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">No subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Topic" htmlFor="log-topic" optional>
            <Select id="log-topic" name="topicId" defaultValue="" disabled={topics.length === 0}>
              <option value="">{topics.length === 0 ? "No topics" : "No topic"}</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Note" htmlFor="log-note" optional>
          <Input id="log-note" name="note" maxLength={300} placeholder="What did you cover?" />
        </Field>
      </form>
    </Dialog>
  );
}

function GoalDialog({ open, onOpenChange, goal, studyDays }: { open: boolean; onOpenChange: (open: boolean) => void; goal: number; studyDays: number[] }) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [days, setDays] = React.useState<number[]>(studyDays);
  const [minutes, setMinutes] = React.useState(goal);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setDays(studyDays);
      setMinutes(goal);
      setError(null);
    }
  }, [open, studyDays, goal]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Daily goal and study days"
      description="Choose something sustainable. Days you leave off are rest days and never break your streak."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={pending}
            onClick={() => {
              setError(null);
              startTransition(async () => {
                const result = await updateStudyPreferences({ studyDays: days, dailyGoalMinutes: minutes });
                if (!result.ok) return setError(result.error);
                toast.success("Study plan updated.");
                onOpenChange(false);
              });
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Minutes per study day" htmlFor="goal-minutes" error={error} hint="Between 10 minutes and 4 hours.">
          <Input id="goal-minutes" type="number" inputMode="numeric" min={10} max={240} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-medium">Study days</p>
          <div role="group" aria-label="Study days" className="grid grid-cols-7 gap-1.5">
            {DAYS.map((label, index) => {
              const selected = days.includes(index);
              return (
                <button
                  key={label}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => setDays(selected ? days.filter((d) => d !== index) : [...days, index])}
                  className={cn(
                    "h-10 rounded-[10px] border text-xs font-medium transition-colors duration-200",
                    selected ? "border-accent bg-accent text-white" : "border-line text-muted hover:border-line-strong",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
