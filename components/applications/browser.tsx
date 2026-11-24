"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Radar,
  Search,
  Trash2,
} from "lucide-react";
import { deleteApplication, setApplicationArchived, setApplicationStatus } from "@/lib/actions/applications";
import type { ApplicationSummary } from "@/lib/admissions";
import { CATEGORIES, SETTLED_STATUSES, categoryLabel, statusTone, type Category } from "@/lib/constants";
import { addMonths, daysBetween, formatDate, monthLabel, relativeDay, startOfMonth, urgency } from "@/lib/dates";
import { cn, hostname } from "@/lib/utils";
import { KIND_META, MonthGrid, type CalendarItem } from "@/components/calendar/month-grid";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Badge, EmptyState, Panel, Progress, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { ApplicationDialog } from "./application-dialog";

type View = "list" | "cards" | "calendar";
type Sort = "deadline" | "status" | "name";
const VIEW_KEY = "northstar-applications-view";

export function DateChip({ date, today, label }: { date: string; today: string; label?: string }) {
  const level = urgency(date, today);
  const tone = level === "overdue" ? "red" : level === "urgent" ? "amber" : level === "soon" ? "blue" : "neutral";
  return (
    <Badge tone={tone}>
      {label ? `${label} ` : ""}
      {relativeDay(date, today)}
    </Badge>
  );
}

function StatusMenu({ app, statuses }: { app: ApplicationSummary; statuses: string[] }) {
  const toast = useToast();
  const [, startTransition] = React.useTransition();
  return (
    <Menu
      align="start"
      trigger={
        <button type="button" className="rounded-md transition-opacity hover:opacity-80" aria-label={`Status: ${app.status}. Change status`}>
          <Badge tone={statusTone(app.status)}>{app.status}</Badge>
        </button>
      }
    >
      {[...new Set([...statuses, app.status])].map((status) => (
        <MenuItem
          key={status}
          onSelect={() =>
            startTransition(async () => {
              const result = await setApplicationStatus({ id: app.id, status });
              if (!result.ok) return toast.error(result.error);
              if (status === "Submitted" || status === "Accepted") fireConfetti();
            })
          }
        >
          <span className={cn("size-1.5 rounded-full", status === app.status ? "bg-accent" : "bg-transparent")} />
          {status}
        </MenuItem>
      ))}
    </Menu>
  );
}

function RowMenu({ app, onDelete }: { app: ApplicationSummary; onDelete: () => void }) {
  const toast = useToast();
  const [, startTransition] = React.useTransition();
  return (
    <Menu
      trigger={
        <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${app.institution}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      }
    >
      {app.website ? (
        <MenuItem icon={<ExternalLink />} onSelect={() => window.open(app.website as string, "_blank", "noopener,noreferrer")}>
          Open official site
        </MenuItem>
      ) : null}
      <MenuItem
        icon={app.archived ? <ArchiveRestore /> : <Archive />}
        onSelect={() =>
          startTransition(async () => {
            const result = await setApplicationArchived({ id: app.id, archived: !app.archived });
            if (!result.ok) return toast.error(result.error);
            toast.success(app.archived ? "Restored to your tracker." : "Archived.");
          })
        }
      >
        {app.archived ? "Restore" : "Archive"}
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Trash2 />} danger onSelect={onDelete}>
        Delete
      </MenuItem>
    </Menu>
  );
}

function title(app: ApplicationSummary) {
  return app.category === "cet" && app.program ? app.program : app.institution;
}
function subtitle(app: ApplicationSummary) {
  if (app.category === "cet" && app.program) return app.institution;
  if (app.category === "scholarship") return app.organization ?? app.program ?? "";
  return app.program ?? "";
}

/** Shown in the date column when there is no upcoming date: what the tracker knows about the period. */
function periodNote(app: ApplicationSummary) {
  const t = app.tracked;
  if (!t) return null;
  if (t.state === "closed") return t.deadline ? `Closed ${formatDate(t.deadline.date, "short")}` : "Applications closed";
  if (t.state === "rolling") return "Open all year";
  if (t.state === "upcoming" && t.opensOn) return `Opens ${formatDate(t.opensOn, "short")}`;
  if (t.state === "unknown") return "Not announced yet";
  return null;
}

/** The date that decides urgency: the student's own deadline, else the tracked one. */
function effectiveDeadline(app: ApplicationSummary) {
  if (app.deadline) return { date: app.deadline, label: "Deadline", tracked: false };
  if (app.tracked?.deadline) return { date: app.tracked.deadline.date, label: app.tracked.deadline.label, tracked: true };
  return null;
}

function TrackedMark({ className }: { className?: string }) {
  return (
    <span title="Found by the daily deadline tracker" className={cn("inline-flex items-center gap-0.5 text-[10.5px] font-medium text-accent-text", className)}>
      <Radar className="size-3" />
      Tracked
    </span>
  );
}

/** Applications whose deadline (own or tracked) falls in the next three weeks. */
function ClosingSoon({ apps, today }: { apps: ApplicationSummary[]; today: string }) {
  const soon = apps
    .filter((a) => !a.archived && !SETTLED_STATUSES.has(a.status))
    .flatMap((a) => {
      /* The nearest cut-off: the deadline, or an earlier tracked one such as a payment deadline for a test date. */
      const own = effectiveDeadline(a);
      const cutoff = !a.deadline && a.tracked?.next?.kind === "deadline" ? { date: a.tracked.next.date, label: a.tracked.next.label, tracked: true } : null;
      const d = [own, cutoff].filter((x): x is NonNullable<typeof x> => Boolean(x) && (x as { date: string }).date >= today).sort((x, y) => x.date.localeCompare(y.date))[0];
      if (!d) return [];
      const left = daysBetween(today, d.date);
      return left >= 0 && left <= 21 ? [{ app: a, ...d, left }] : [];
    })
    .sort((a, b) => a.left - b.left);
  if (soon.length === 0) return null;
  return (
    <section aria-labelledby="closing-soon" className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="closing-soon" className="text-[13px] font-semibold">
          Closing soon <span className="tabular font-normal text-muted">{soon.length}</span>
        </h2>
        <Link href="/applications/tracker" className="text-xs font-medium text-accent-text hover:underline">
          All schools&apos; deadlines
        </Link>
      </div>
      <div className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1">
        {soon.map(({ app, date, label, left, tracked }) => (
          <Link
            key={app.id}
            href={`/applications/${app.id}`}
            className={cn(
              "min-w-56 max-w-72 shrink-0 snap-start rounded-2xl border bg-surface px-4 py-3 transition-colors hover:border-line-strong",
              left <= 3 ? "border-red/40" : left <= 7 ? "border-amber/40" : "border-line",
            )}
          >
            <p className="truncate text-[13.5px] font-semibold">{title(app)}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{label}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className={cn("tabular text-[13px] font-semibold", left <= 3 ? "text-red" : left <= 7 ? "text-amber" : "text-fg")}>
                {left === 0 ? "Today" : left === 1 ? "Tomorrow" : `${left} days left`}
              </span>
              <span className="text-xs text-faint">{formatDate(date, "short")}</span>
            </div>
            {tracked ? <TrackedMark className="mt-1.5" /> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ApplicationsBrowser({
  applications,
  statuses,
  today,
  scope,
}: {
  applications: ApplicationSummary[];
  statuses: string[];
  today: string;
  /** "scholarship" locks the browser to scholarships; "all" shows every category. */
  scope: "all" | "scholarship";
}) {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [view, setView] = React.useState<View>("list");
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<"all" | Category>("all");
  const [status, setStatus] = React.useState("all");
  const [sort, setSort] = React.useState<Sort>("deadline");
  const [showArchived, setShowArchived] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState<ApplicationSummary | null>(null);
  const [month, setMonth] = React.useState(startOfMonth(today));
  const [selectedDay, setSelectedDay] = React.useState<string | null>(today);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "list" || saved === "cards" || saved === "calendar") setView(saved);
    } catch {
      /* ignore */
    }
  }, []);

  React.useEffect(() => {
    if (params.get("new") === "1") {
      setDialogOpen(true);
      router.replace(scope === "scholarship" ? "/scholarships" : "/applications", { scroll: false });
    }
  }, [params, router, scope]);

  function changeView(next: View) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const scoped = scope === "scholarship" ? applications.filter((a) => a.category === "scholarship") : applications;
  const archivedCount = scoped.filter((a) => a.archived).length;

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = scoped.filter((a) => {
      if (a.archived !== showArchived) return false;
      if (category !== "all" && a.category !== category) return false;
      if (status !== "all" && a.status !== status) return false;
      if (!needle) return true;
      return [a.institution, a.program, a.organization, a.status].some((v) => v?.toLowerCase().includes(needle));
    });
    const statusOrder = new Map(statuses.map((s, i) => [s, i]));
    return [...list].sort((a, b) => {
      if (sort === "name") return title(a).localeCompare(title(b));
      if (sort === "status") return (statusOrder.get(a.status) ?? 99) - (statusOrder.get(b.status) ?? 99) || title(a).localeCompare(title(b));
      const da = a.nextDate ?? "9999";
      const dbb = b.nextDate ?? "9999";
      return da.localeCompare(dbb) || title(a).localeCompare(title(b));
    });
  }, [scoped, query, category, status, sort, showArchived, statuses]);

  const calendarItems = React.useMemo<CalendarItem[]>(
    () =>
      filtered.flatMap((a) => {
        const items: CalendarItem[] = [];
        const href = `/applications/${a.id}`;
        if (a.deadline) items.push({ id: `${a.id}-d`, date: a.deadline, title: `${title(a)} deadline`, kind: "deadline", href });
        if (a.examDate) items.push({ id: `${a.id}-e`, date: a.examDate, title: `${title(a)} exam`, kind: "exam", href });
        if (a.opensOn) items.push({ id: `${a.id}-o`, date: a.opensOn, title: `${title(a)} opens`, kind: "opens", href });
        /* Tracked dates fill in where the student has not entered their own. */
        for (const m of a.tracked?.milestones ?? []) {
          if (m.kind === "deadline" && a.deadline) continue;
          if (m.kind === "exam" && a.examDate) continue;
          if (m.kind === "opens" && a.opensOn) continue;
          if (m.kind !== "deadline" && m.kind !== "exam" && m.kind !== "opens") continue;
          items.push({ id: `${a.id}-t-${m.kind}-${m.date}`, date: m.date, title: `${title(a)}: ${m.label} (tracked)`, kind: m.kind, href });
        }
        return items;
      }),
    [filtered],
  );

  const noun = scope === "scholarship" ? "scholarship" : "application";
  const hasAny = scoped.some((a) => !a.archived);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-40 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${noun}s`} aria-label={`Search ${noun}s`} className="pl-9" />
        </div>
        {scope === "all" ? (
          <Select value={category} onChange={(e) => setCategory(e.target.value as "all" | Category)} aria-label="Filter by type" className="w-auto min-w-36">
            <option value="all">All types</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.plural}
              </option>
            ))}
          </Select>
        ) : null}
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="w-auto min-w-36">
          <option value="all">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by" className="w-auto min-w-36">
          <option value="deadline">Sort: next date</option>
          <option value="status">Sort: status</option>
          <option value="name">Sort: name</option>
        </Select>
        <div className="flex-1" />
        <Segmented
          label="View"
          value={view}
          onChange={changeView}
          options={[
            { value: "list", label: "List", icon: <List /> },
            { value: "cards", label: "Cards", icon: <LayoutGrid /> },
            { value: "calendar", label: "Calendar", icon: <CalendarDays /> },
          ]}
        />
        <Link href="/applications/tracker" className={buttonClass("secondary")}>
          <Radar className="size-4" />
          Deadline tracker
        </Link>
        <Button variant="primary" onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" />
          Add {noun}
        </Button>
      </div>

      {!showArchived ? <ClosingSoon apps={scoped} today={today} /> : null}

      {!hasAny && !showArchived ? (
        <Panel>
          <EmptyState mascot="idle"
            icon={<GraduationCap />}
            title={scope === "scholarship" ? "No scholarships tracked yet" : "Nothing in your tracker yet"}
            description={
              scope === "scholarship"
                ? "Add a scholarship you are eyeing, or pick one from the providers below to start with its official link."
                : "Add the universities, entrance exams and scholarships you are considering. You can fill in dates later."
            }
            action={
              <Button variant="primary" onClick={() => setDialogOpen(true)}>
                <Plus className="size-4" />
                Add your first {noun}
              </Button>
            }
          />
        </Panel>
      ) : filtered.length === 0 && view !== "calendar" ? (
        <Panel>
          <EmptyState title={showArchived ? "Nothing archived" : "No matches"} description={showArchived ? "Archived items appear here." : "Try a different search or filter."} />
        </Panel>
      ) : view === "list" ? (
        <Panel className="divide-y divide-line overflow-hidden">
          {filtered.map((app) => (
            <div key={app.id} className="flex items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-hover/60 sm:gap-4 sm:px-5">
              <Link href={`/applications/${app.id}`} className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">{title(app)}</span>
                  {app.needsAttention ? <span className="size-1.5 shrink-0 rounded-full bg-amber" title="Needs attention" /> : null}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {[scope === "all" ? categoryLabel(app.category) : null, subtitle(app)].filter(Boolean).join(" · ") || " "}
                </span>
              </Link>
              {app.requirementsTotal > 0 ? (
                <div className="hidden w-28 shrink-0 md:block" title={`${app.requirementsDone} of ${app.requirementsTotal} requirements done`}>
                  <Progress value={(app.requirementsDone / app.requirementsTotal) * 100} tone={app.requirementsDone === app.requirementsTotal ? "green" : "accent"} label="Requirements completed" />
                  <p className="tabular mt-1 text-[11px] text-faint">
                    {app.requirementsDone}/{app.requirementsTotal} requirements
                  </p>
                </div>
              ) : null}
              <div className="hidden w-44 shrink-0 text-right sm:block">
                {app.nextDate ? (
                  <>
                    <p className="text-[13px]">
                      {app.nextTracked ? <TrackedMark className="mr-1.5" /> : null}
                      {formatDate(app.nextDate)}
                    </p>
                    <p className="truncate text-[11px] text-faint" title={app.nextLabel ?? undefined}>
                      {app.nextLabel ?? "Deadline"} · {relativeDay(app.nextDate, today)}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-faint">{periodNote(app) ?? "No date yet"}</p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                <StatusMenu app={app} statuses={statuses} />
                {app.nextDate ? <span className="sm:hidden"><DateChip date={app.nextDate} today={today} /></span> : null}
              </div>
              <RowMenu app={app} onDelete={() => setDeleting(app)} />
            </div>
          ))}
        </Panel>
      ) : view === "cards" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((app) => (
            <Panel key={app.id} className="flex flex-col p-4 transition-colors duration-200 hover:border-line-strong">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/applications/${app.id}`} className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-faint">{categoryLabel(app.category)}</p>
                  <p className="mt-1 truncate text-[15px] font-semibold tracking-tight">{title(app)}</p>
                  <p className="truncate text-xs text-muted">{subtitle(app) || " "}</p>
                </Link>
                <RowMenu app={app} onDelete={() => setDeleting(app)} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <StatusMenu app={app} statuses={statuses} />
                {app.deadline ? <DateChip date={app.deadline} today={today} label="Due" /> : null}
                {app.examDate ? <DateChip date={app.examDate} today={today} label="Exam" /> : null}
                {!app.deadline && app.tracked?.deadline && app.tracked.deadline.date >= today ? <DateChip date={app.tracked.deadline.date} today={today} label="Closes" /> : null}
                {!app.examDate && app.tracked?.exam ? <DateChip date={app.tracked.exam.date} today={today} label="Exam" /> : null}
                {app.tracked && !app.deadline && !(app.tracked.deadline && app.tracked.deadline.date >= today) ? (
                  <Badge>{periodNote(app) ?? "No date yet"}</Badge>
                ) : null}
              </div>
              <div className="mt-auto pt-4">
                {app.requirementsTotal > 0 ? (
                  <>
                    <Progress value={(app.requirementsDone / app.requirementsTotal) * 100} tone={app.requirementsDone === app.requirementsTotal ? "green" : "accent"} label="Requirements completed" />
                    <p className="tabular mt-1.5 text-[11px] text-faint">
                      {app.requirementsDone} of {app.requirementsTotal} requirements done
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] text-faint">No requirements listed yet</p>
                )}
                {app.website ? (
                  <a href={app.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-accent-text hover:underline">
                    {hostname(app.website)}
                    <ExternalLink className="size-3" />
                  </a>
                ) : null}
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">{monthLabel(month)}</p>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => { setMonth(startOfMonth(today)); setSelectedDay(today); }}>
                Today
              </Button>
              <Button variant="ghost" size="icon" className="size-8" aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))}>
                <ChevronLeft className="size-4" />
              </Button>
              <Button variant="ghost" size="icon" className="size-8" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
          <MonthGrid month={month} today={today} items={calendarItems} selected={selectedDay} onSelect={setSelectedDay} />
          {selectedDay ? (
            <div className="mt-4">
              <p className="mb-2 text-[13px] font-semibold">{formatDate(selectedDay, "long")}</p>
              {calendarItems.filter((i) => i.date === selectedDay).length === 0 ? (
                <p className="text-[13px] text-muted">No application dates on this day.</p>
              ) : (
                <div className="space-y-1.5">
                  {calendarItems
                    .filter((i) => i.date === selectedDay)
                    .map((item) => (
                      <Link key={item.id} href={item.href ?? "#"} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] hover:border-line-strong">
                        <span className={cn("size-2 rounded-full", KIND_META[item.kind].dot)} />
                        <span className="flex-1 font-medium">{item.title}</span>
                        <span className="text-xs text-faint">{KIND_META[item.kind].label}</span>
                      </Link>
                    ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {archivedCount > 0 || showArchived ? (
        <button type="button" onClick={() => setShowArchived((v) => !v)} className="mt-4 text-xs text-muted hover:text-fg">
          {showArchived ? "Back to active" : `Show archived (${archivedCount})`}
        </button>
      ) : null}

      <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} statuses={statuses} defaultCategory={scope === "scholarship" ? "scholarship" : "college"} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting ? title(deleting) : ""}?`}
        description="This also removes its requirements checklist. Uploaded documents are kept. This cannot be undone."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            if (!deleting) return;
            const result = await deleteApplication({ id: deleting.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Deleted.");
            setDeleting(null);
          })
        }
      />
    </>
  );
}
