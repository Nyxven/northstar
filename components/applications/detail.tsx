"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarClock,
  ExternalLink,
  FileText,
  ListChecks,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Plus,
  Quote,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  addCommonRequirements,
  addRequirement,
  deleteApplication,
  deleteRequirement,
  linkRequirementDocument,
  saveApplicationNotes,
  setApplicationArchived,
  setApplicationStatus,
  setRequirementStatus,
} from "@/lib/actions/applications";
import { toggleTask } from "@/lib/actions/tasks";
import {
  REQUIREMENT_DONE,
  REQUIREMENT_STATUSES,
  categoryLabel,
  requirementTone,
  statusTone,
  type Category,
} from "@/lib/constants";
import { formatDate, relativeDay } from "@/lib/dates";
import { cn, hostname } from "@/lib/utils";
import { TaskDialog, type TaskFormContext } from "@/components/tasks/task-dialog";
import { Button, buttonClass } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Badge, EmptyState, Panel, Progress, SectionTitle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { ApplicationDialog, type ApplicationDraft } from "./application-dialog";
import type { TrackedInfo } from "@/lib/admissions";
import { STATE_LABEL } from "@/lib/periods";
import { DateChip } from "./browser";

type Requirement = { id: string; name: string; status: string; dueDate: string | null; documentId: string | null };
type DocumentRef = { id: string; name: string; category: string; applicationId: string | null };
type TaskRef = { id: string; title: string; dueDate: string | null; done: boolean; priority: string };

export function ApplicationDetail({
  application,
  requirements,
  documents,
  tasks,
  tracked,
  statuses,
  today,
  taskContext,
}: {
  application: ApplicationDraft & { id: string; archived: boolean };
  requirements: Requirement[];
  documents: DocumentRef[];
  tasks: TaskRef[];
  tracked: TrackedInfo | null;
  statuses: string[];
  today: string;
  taskContext: TaskFormContext;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);
  const [newRequirement, setNewRequirement] = React.useState("");
  const [notes, setNotes] = React.useState(application.notes ?? "");
  const [notesSaved, setNotesSaved] = React.useState(true);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) return toast.error(result.error ?? "Something went wrong.");
      if (success) toast.success(success);
    });

  const done = requirements.filter((r) => REQUIREMENT_DONE.has(r.status)).length;
  const isCet = application.category === "cet";
  const heading = isCet && application.program ? application.program : application.institution;
  const sub = isCet && application.program ? application.institution : (application.program ?? application.organization);
  const attached = documents.filter((d) => d.applicationId === application.id || requirements.some((r) => r.documentId === d.id));

  /* Tracked dates stand in for any the student has not entered; their own always win. */
  const dates: { label: string; date: string | null; tracked?: string }[] = [
    { label: "Opens", date: application.opensOn ?? tracked?.opensOn ?? null, tracked: !application.opensOn && tracked?.opensOn ? "Applications open" : undefined },
    {
      label: "Deadline",
      date: application.deadline ?? tracked?.deadline?.date ?? null,
      tracked: !application.deadline && tracked?.deadline ? tracked.deadline.label : undefined,
    },
    ...(application.category !== "scholarship"
      ? [
          {
            label: "Exam",
            date: application.examDate ?? tracked?.exam?.date ?? null,
            tracked: !application.examDate && tracked?.exam ? tracked.exam.label : undefined,
          },
        ]
      : []),
  ];

  function submitRequirement(event: React.FormEvent) {
    event.preventDefault();
    const name = newRequirement.trim();
    if (!name) return;
    setNewRequirement("");
    run(() => addRequirement({ applicationId: application.id, name }));
  }

  return (
    <>
      <Link href={application.category === "scholarship" ? "/scholarships" : "/applications"} className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        {application.category === "scholarship" ? "Scholarships" : "Applications"}
      </Link>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-faint">
            {categoryLabel(application.category)}
            {application.applicationType ? ` · ${application.applicationType}` : ""}
            {application.archived ? " · Archived" : ""}
          </p>
          <h1 className="mt-1 text-[22px] font-semibold leading-tight tracking-tight">{heading}</h1>
          {sub ? <p className="mt-0.5 text-sm text-muted">{sub}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Menu
              align="start"
              trigger={
                <button type="button" className="rounded-md hover:opacity-80" aria-label={`Status: ${application.status}. Change status`}>
                  <Badge tone={statusTone(application.status)} className="h-6 px-2.5 text-xs">
                    {application.status}
                  </Badge>
                </button>
              }
            >
              {[...new Set([...statuses, application.status])].map((status) => (
                <MenuItem
                  key={status}
                  onSelect={() =>
                    startTransition(async () => {
                      const result = await setApplicationStatus({ id: application.id, status });
                      if (!result.ok) return toast.error(result.error);
                      if (status === "Submitted" || status === "Accepted") fireConfetti();
                    })
                  }
                >
                  <span className={cn("size-1.5 rounded-full", status === application.status ? "bg-accent" : "bg-transparent")} />
                  {status}
                </MenuItem>
              ))}
            </Menu>
            {application.deadline ? <DateChip date={application.deadline} today={today} label="Deadline" /> : null}
            {application.website ? (
              <a href={application.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-accent-text hover:underline">
                {hostname(application.website)}
                <ExternalLink className="size-3" />
              </a>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            Edit
          </Button>
          <Menu
            trigger={
              <Button variant="secondary" size="icon" aria-label="More actions">
                <MoreHorizontal className="size-4" />
              </Button>
            }
          >
            <MenuItem
              icon={application.archived ? <ArchiveRestore /> : <Archive />}
              onSelect={() =>
                run(() => setApplicationArchived({ id: application.id, archived: !application.archived }), application.archived ? "Restored." : "Archived.")
              }
            >
              {application.archived ? "Restore" : "Archive"}
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleteOpen(true)}>
              Delete
            </MenuItem>
          </Menu>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {dates.map((d) => (
          <div key={d.label} className="bg-surface px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-faint">{d.label}</p>
            {d.date ? (
              <>
                <p className="mt-1 text-sm font-medium">{formatDate(d.date)}</p>
                <p className="text-xs text-muted">{d.label === "Opens" && d.date < today ? "Already open" : relativeDay(d.date, today)}</p>
                {d.tracked ? (
                  <p className="mt-1 inline-flex max-w-full items-center gap-1 text-[11px] font-medium text-accent-text" title={d.tracked}>
                    <Radar className="size-3 shrink-0" />
                    <span className="truncate">Tracked · {d.tracked}</span>
                  </p>
                ) : null}
              </>
            ) : (
              <button type="button" onClick={() => setEditOpen(true)} className="mt-1 text-[13px] text-muted hover:text-accent-text">
                Not set · add
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section aria-labelledby="requirements-heading">
            <SectionTitle
              action={
                requirements.length > 0 ? (
                  <span className="tabular text-xs text-muted">
                    {done} of {requirements.length} done
                  </span>
                ) : null
              }
            >
              <span id="requirements-heading">Requirements</span>
            </SectionTitle>
            <Panel className="overflow-hidden">
              {requirements.length > 0 ? (
                <div className="px-4 pt-4">
                  <Progress value={(done / requirements.length) * 100} tone={done === requirements.length ? "green" : "accent"} label="Requirements completed" />
                </div>
              ) : null}
              {requirements.length === 0 ? (
                <EmptyState
                  icon={<ListChecks />}
                  title="No requirements listed"
                  description="Add what the school asks for, or start from a checklist of commonly required documents and edit it."
                  action={
                    <Button
                      variant="secondary"
                      loading={pending}
                      onClick={() =>
                        startTransition(async () => {
                          const result = await addCommonRequirements({ applicationId: application.id });
                          if (!result.ok) return toast.error(result.error);
                          toast.success(result.data.added ? "Checklist added. Confirm it against the official list." : "Nothing to add for this type.");
                        })
                      }
                    >
                      Add common requirements
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-line pt-2">
                  {requirements.map((r) => {
                    const complete = REQUIREMENT_DONE.has(r.status);
                    const linked = documents.find((d) => d.id === r.documentId);
                    return (
                      <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
                        <Checkbox
                          checked={complete}
                          label={`Mark ${r.name} as ${complete ? "not started" : "completed"}`}
                          onChange={(next) => {
                            if (next && done + 1 === requirements.length) fireConfetti();
                            run(() => setRequirementStatus({ id: r.id, status: next ? "completed" : "not_started" }));
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-[13.5px]", complete && "text-muted line-through")}>{r.name}</p>
                          {linked ? (
                            <a href={`/api/documents/${linked.id}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-accent-text hover:underline">
                              <Paperclip className="size-3 shrink-0" />
                              <span className="truncate">{linked.name}</span>
                            </a>
                          ) : null}
                        </div>
                        <Select
                          value={r.status}
                          onChange={(e) => run(() => setRequirementStatus({ id: r.id, status: e.target.value as (typeof REQUIREMENT_STATUSES)[number]["value"] }))}
                          aria-label={`Status of ${r.name}`}
                          className={cn("w-36 [&_select]:h-8 [&_select]:text-xs", requirementTone(r.status) === "green" && "[&_select]:text-green")}
                        >
                          {REQUIREMENT_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </Select>
                        <Menu
                          trigger={
                            <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${r.name}`}>
                              <MoreHorizontal className="size-4" />
                            </Button>
                          }
                        >
                          {documents.length === 0 ? (
                            <MenuItem icon={<Paperclip />} onSelect={() => router.push(`/documents?upload=1&application=${application.id}`)}>
                              Upload a document
                            </MenuItem>
                          ) : (
                            documents.slice(0, 8).map((d) => (
                              <MenuItem key={d.id} icon={<Paperclip />} onSelect={() => run(() => linkRequirementDocument({ id: r.id, documentId: d.id }), "Document attached.")}>
                                <span className="max-w-48 truncate">{d.name}</span>
                              </MenuItem>
                            ))
                          )}
                          {r.documentId ? (
                            <MenuItem icon={<X />} onSelect={() => run(() => linkRequirementDocument({ id: r.id, documentId: null }))}>
                              Remove attachment
                            </MenuItem>
                          ) : null}
                          <MenuSeparator />
                          <MenuItem icon={<Trash2 />} danger onSelect={() => run(() => deleteRequirement({ id: r.id }))}>
                            Delete requirement
                          </MenuItem>
                        </Menu>
                      </li>
                    );
                  })}
                </ul>
              )}
              <form onSubmit={submitRequirement} className="flex gap-2 border-t border-line p-3">
                <Input value={newRequirement} onChange={(e) => setNewRequirement(e.target.value)} placeholder="Add a requirement" aria-label="New requirement" maxLength={160} className="h-9" />
                <Button type="submit" variant="secondary" disabled={!newRequirement.trim()} className="h-9">
                  <Plus className="size-4" />
                  Add
                </Button>
              </form>
            </Panel>
            <p className="mt-2 text-xs text-faint">Requirements differ per school and year. Confirm this list against the official announcement.</p>
          </section>

          <section aria-labelledby="notes-heading">
            <SectionTitle
              action={
                !notesSaved ? (
                  <Button
                    size="sm"
                    variant="primary"
                    loading={pending}
                    onClick={() =>
                      startTransition(async () => {
                        const result = await saveApplicationNotes({ id: application.id, notes });
                        if (!result.ok) return toast.error(result.error);
                        setNotesSaved(true);
                        toast.success("Notes saved.");
                      })
                    }
                  >
                    Save notes
                  </Button>
                ) : null
              }
            >
              <span id="notes-heading">Notes</span>
            </SectionTitle>
            <Textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setNotesSaved(false);
              }}
              rows={5}
              maxLength={5000}
              placeholder="Portal login reminders, contact persons, things to double-check…"
              aria-label="Notes"
            />
          </section>

          {application.category === "scholarship" && (application.eligibility || application.coverage) ? (
            <section className="grid gap-4 sm:grid-cols-2">
              {application.eligibility ? (
                <div>
                  <SectionTitle>Eligibility</SectionTitle>
                  <p className="whitespace-pre-wrap text-[13.5px] text-muted">{application.eligibility}</p>
                </div>
              ) : null}
              {application.coverage ? (
                <div>
                  <SectionTitle>What it covers</SectionTitle>
                  <p className="whitespace-pre-wrap text-[13.5px] text-muted">{application.coverage}</p>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>

        <div className="space-y-6">
          {tracked ? <TrackedPanel tracked={tracked} today={today} /> : null}
          <section aria-labelledby="reminders-heading">
            <SectionTitle
              action={
                <Button variant="ghost" size="sm" className="-mr-2" onClick={() => setTaskOpen(true)}>
                  <Plus className="size-4" />
                  Add
                </Button>
              }
            >
              <span id="reminders-heading">Reminders and tasks</span>
            </SectionTitle>
            <Panel>
              {tasks.length === 0 ? (
                <EmptyState icon={<CalendarClock />} title="No reminders yet" description="Add a dated task and it shows up on your dashboard, calendar and notifications." className="py-8" />
              ) : (
                <ul className="divide-y divide-line">
                  {tasks.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
                      <Checkbox checked={t.done} label={`Mark ${t.title} as ${t.done ? "not done" : "done"}`} onChange={(next) => run(() => toggleTask({ id: t.id, done: next }))} />
                      <span className={cn("min-w-0 flex-1 truncate text-[13.5px]", t.done && "text-muted line-through")}>{t.title}</span>
                      {t.dueDate && !t.done ? <DateChip date={t.dueDate} today={today} /> : null}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>

          <section aria-labelledby="documents-heading">
            <SectionTitle
              action={
                <Link href={`/documents?upload=1&application=${application.id}`} className={buttonClass("ghost", "sm", "-mr-2")}>
                  <Plus className="size-4" />
                  Upload
                </Link>
              }
            >
              <span id="documents-heading">Documents</span>
            </SectionTitle>
            <Panel>
              {attached.length === 0 ? (
                <EmptyState icon={<FileText />} title="Nothing attached" description="Upload a file for this application, or attach one to a requirement." className="py-8" />
              ) : (
                <ul className="divide-y divide-line">
                  {attached.map((d) => (
                    <li key={d.id}>
                      <a href={`/api/documents/${d.id}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-2.5 hover:bg-hover/60">
                        <FileText className="size-4 shrink-0 text-faint" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px]">{d.name}</span>
                          <span className="block text-[11px] text-faint">{d.category}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>

          {application.links.length > 0 ? (
            <section aria-labelledby="links-heading">
              <SectionTitle>
                <span id="links-heading">Important links</span>
              </SectionTitle>
              <Panel className="divide-y divide-line">
                {application.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-2.5 text-[13.5px] hover:bg-hover/60">
                    <span className="min-w-0 flex-1 truncate">{link.label}</span>
                    <span className="truncate text-xs text-faint">{hostname(link.url)}</span>
                    <ExternalLink className="size-3.5 shrink-0 text-faint" />
                  </a>
                ))}
              </Panel>
            </section>
          ) : null}
        </div>
      </div>

      <ApplicationDialog open={editOpen} onOpenChange={setEditOpen} application={{ ...application, category: application.category as Category }} statuses={statuses} />
      <TaskDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        context={taskContext}
        defaults={{ applicationId: application.id, category: application.category === "scholarship" ? "Scholarship" : "Application", dueDate: application.deadline && application.deadline >= today ? application.deadline : today }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${heading}?`}
        description="This also removes its requirements checklist. Uploaded documents are kept. This cannot be undone."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deleteApplication({ id: application.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Deleted.");
            router.replace(application.category === "scholarship" ? "/scholarships" : "/applications");
          })
        }
      />
    </>
  );
}

/** What the daily deadline tracker found for this school, with sources. */
function TrackedPanel({ tracked, today }: { tracked: TrackedInfo; today: string }) {
  const [all, setAll] = React.useState(false);
  const upcoming = tracked.milestones.filter((m) => m.date >= today);
  const list = all ? tracked.milestones : upcoming.length > 0 ? upcoming : tracked.milestones.slice(-3);
  return (
    <section aria-labelledby="tracker-heading">
      <SectionTitle
        action={
          <Link href="/applications/tracker" className="text-xs font-medium text-accent-text hover:underline">
            All schools
          </Link>
        }
      >
        <span id="tracker-heading" className="inline-flex items-center gap-1.5">
          <Radar className="size-4 text-accent-text" />
          Deadline tracker
        </span>
      </SectionTitle>
      <Panel className="p-4 text-[13px]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={tracked.state === "closing" ? "amber" : tracked.state === "open" || tracked.state === "rolling" ? "green" : tracked.state === "upcoming" ? "blue" : "neutral"}>
            {tracked.state === "closing" && tracked.daysLeft !== null ? `Closes in ${tracked.daysLeft} day${tracked.daysLeft === 1 ? "" : "s"}` : STATE_LABEL[tracked.state]}
          </Badge>
          <span className="text-xs text-muted">
            {tracked.school}
            {tracked.cycle ? ` · ${tracked.cycle}` : ""}
          </span>
        </div>
        {list.length > 0 ? (
          <ol className="mt-3 space-y-2.5">
            {list.map((m) => (
              <li key={`${m.kind}-${m.date}-${m.label}`} className={cn("grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2.5", m.date < today && "opacity-60")}>
                <span className="tabular text-xs text-muted">{formatDate(m.date, "short")}</span>
                <span>
                  <span className="font-medium">{m.label}</span>
                  {m.date >= today ? <span className="text-xs text-muted"> · {relativeDay(m.date, today)}</span> : null}
                  {m.evidence ? (
                    <span className="mt-0.5 flex gap-1.5 text-xs text-muted">
                      <Quote className="mt-0.5 size-3 shrink-0" />
                      <span className="italic">{m.evidence}</span>
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-muted">
            {tracked.state === "rolling" ? "No fixed deadline: applications are accepted any time." : "No dates for this cycle have been published yet. Checked again every morning."}
          </p>
        )}
        {tracked.milestones.length > list.length || all ? (
          <button type="button" onClick={() => setAll(!all)} className="mt-2 text-xs font-medium text-accent-text hover:underline">
            {all ? "Show upcoming only" : `Show all ${tracked.milestones.length} dates`}
          </button>
        ) : null}
        {tracked.note ? <p className="mt-3 text-xs text-muted">{tracked.note}</p> : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-2.5 text-xs text-muted">
          {tracked.sourceUrl ? (
            <a href={tracked.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-text hover:underline">
              {tracked.sourceName ?? hostname(tracked.sourceUrl)}
              <ExternalLink className="size-3" />
            </a>
          ) : null}
          <span className="inline-flex items-center gap-1">
            {tracked.verification === "official" ? <ShieldCheck className="size-3.5 text-green" /> : <ShieldAlert className="size-3.5 text-amber" />}
            {tracked.verification === "official" ? "Official site" : "Unconfirmed"}
          </span>
        </div>
        <p className="mt-2 text-[11.5px] text-faint">Dates you enter with Edit replace these. Reminders use them until then.</p>
      </Panel>
    </section>
  );
}
