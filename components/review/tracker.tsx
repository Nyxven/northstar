"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Link2,
  MoreHorizontal,
  PenLine,
  Play,
  Plus,
  Search,
  Shapes,
  StickyNote,
  Trash2,
} from "lucide-react";
import { addReviewTopic, deleteReviewTopic, importReviewSheet, saveReviewDetails, setReviewStatus } from "@/lib/actions/review";
import {
  IMPORTED,
  MOCKS,
  REVIEW_STATUSES,
  REVIEW_TRACKS,
  STATUS_LABEL,
  topicKey,
  type PracticeKind,
  type ReviewSource,
  type ReviewStatus,
} from "@/lib/review";
import type { ProgressRow } from "@/lib/review-progress";
import { cn, hostname } from "@/lib/utils";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { EmptyState, Notice, Panel, Progress, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type TopicView = {
  itemKey: string;
  name: string;
  sources: ReviewSource[];
  practice?: PracticeKind;
  custom: boolean;
  status: ReviewStatus;
  note: string | null;
  url: string | null;
};
type SectionView = { key: string; name: string; topics: TopicView[] };
type SubjectView = { key: string; name: string; color: string; sections: SectionView[] };

const DOT: Record<ReviewStatus, string> = {
  not_started: "bg-faint/50",
  in_progress: "bg-accent",
  review: "bg-amber",
  finished: "bg-green",
};
const PILL: Record<ReviewStatus, string> = {
  not_started: "border-line text-muted hover:border-line-strong",
  in_progress: "border-accent/30 bg-accent-soft text-accent-text",
  review: "border-amber/30 bg-amber-soft text-amber",
  finished: "border-green/30 bg-green-soft text-green",
};
const SUBJECT_BAR: Record<string, string> = {
  blue: "bg-accent",
  green: "bg-green",
  amber: "bg-amber",
  violet: "bg-[#8b5cf6]",
  teal: "bg-[#14b8a6]",
  neutral: "bg-faint",
};

export function ReviewTracker({ progress, initialTrack }: { progress: ProgressRow[]; initialTrack: string }) {
  const toast = useToast();
  const router = useRouter();
  const [rows, setRows] = React.useState(progress);
  React.useEffect(() => setRows(progress), [progress]);

  const [trackKey, setTrackKey] = React.useState(initialTrack);
  const [subjectKey, setSubjectKey] = React.useState<string>("all");
  const [filter, setFilter] = React.useState<ReviewStatus | "all" | "open">("all");
  const [query, setQuery] = React.useState("");
  const [editing, setEditing] = React.useState<TopicView | null>(null);
  const [adding, setAdding] = React.useState<{ subject: string; section: string; sectionName: string } | null>(null);
  const [importing, setImporting] = React.useState(false);

  const track = REVIEW_TRACKS.find((t) => t.key === trackKey) ?? REVIEW_TRACKS[0]!;
  const byKey = React.useMemo(() => new Map(rows.map((r) => [r.itemKey, r])), [rows]);

  const subjects: SubjectView[] = React.useMemo(() => {
    const custom = rows.filter((r) => r.track === track.key && r.itemKey.startsWith("custom:"));
    const view = (r: ProgressRow): TopicView => ({ itemKey: r.itemKey, name: r.name ?? "Untitled", sources: [], custom: true, status: r.status, note: r.note, url: r.url });
    const list: SubjectView[] = track.subjects.map((s) => {
      const mocks = custom.filter((r) => r.subjectKey === s.key && r.sectionKey === MOCKS).map(view);
      return {
        key: s.key,
        name: s.name,
        color: s.color,
        sections: [
          ...s.sections.map((sec) => ({
            key: sec.key,
            name: sec.name,
            topics: [
              ...sec.topics.map((t) => {
                const key = topicKey(track.key, s.key, sec.key, t.key);
                const row = byKey.get(key);
                return { itemKey: key, name: t.name, sources: t.sources, practice: t.practice, custom: false, status: row?.status ?? "not_started", note: row?.note ?? null, url: row?.url ?? null };
              }),
              ...custom.filter((r) => r.subjectKey === s.key && r.sectionKey === sec.key).map(view),
            ],
          })),
          /* Mock exams come only from the student's own sheets, so the section shows only when there are some. */
          ...(mocks.length ? [{ key: MOCKS, name: "Mock exams", topics: mocks }] : []),
        ],
      };
    });
    const imported = custom.filter((r) => r.subjectKey === IMPORTED).map(view);
    if (imported.length) list.push({ key: IMPORTED, name: "From your sheet", color: "neutral", sections: [{ key: IMPORTED, name: "Topics your sheet has that this tracker doesn't", topics: imported }] });
    return list;
  }, [track, rows, byKey]);

  const all = subjects.flatMap((s) => s.sections.flatMap((sec) => sec.topics));
  const count = (status: ReviewStatus) => all.filter((t) => t.status === status).length;
  const finished = count("finished");
  const pct = all.length ? (finished / all.length) * 100 : 0;

  const upNext = React.useMemo(() => {
    for (const status of ["in_progress", "review", "not_started"] as ReviewStatus[]) {
      for (const s of subjects)
        for (const sec of s.sections)
          for (const t of sec.topics) if (t.status === status) return { topic: t, where: `${s.name} · ${sec.name}` };
    }
    return null;
  }, [subjects]);

  const q = query.trim().toLowerCase();
  const visible = subjects
    .filter((s) => subjectKey === "all" || s.key === subjectKey)
    .map((s) => ({
      ...s,
      sections: s.sections
        .map((sec) => ({
          ...sec,
          total: sec.topics.length,
          done: sec.topics.filter((t) => t.status === "finished").length,
          topics: sec.topics.filter(
            (t) =>
              (filter === "all" || (filter === "open" ? t.status !== "finished" : t.status === filter)) &&
              (!q || t.name.toLowerCase().includes(q) || sec.name.toLowerCase().includes(q) || (t.note ?? "").toLowerCase().includes(q)),
          ),
        }))
        .filter((sec) => sec.topics.length > 0 || (!q && filter === "all")),
    }))
    .filter((s) => s.sections.length > 0);

  async function changeStatus(topic: TopicView, status: ReviewStatus) {
    const before = rows;
    setRows((list) => {
      const existing = list.find((r) => r.itemKey === topic.itemKey);
      if (existing) return list.map((r) => (r.itemKey === topic.itemKey ? { ...r, status } : r));
      return [...list, { itemKey: topic.itemKey, track: track.key, status, note: null, url: null, name: null, subjectKey: null, sectionKey: null, updatedAt: new Date().toISOString() }];
    });
    const result = await setReviewStatus({ track: track.key, itemKey: topic.itemKey, status });
    if (!result.ok) {
      setRows(before);
      toast.error(result.error);
    }
  }

  function switchTrack(key: string) {
    setTrackKey(key);
    setSubjectKey("all");
    setFilter("all");
    setQuery("");
    router.replace(`/review?track=${key}`, { scroll: false });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Exam" value={trackKey} onChange={switchTrack} options={REVIEW_TRACKS.map((t) => ({ value: t.key, label: t.short }))} />
        <div className="flex flex-wrap gap-2">
          {track.key === "abstract" ? (
            <Link href="/review/abstract" className={buttonClass("primary", "md")}>
              <Shapes className="size-4" />
              Practice abstract reasoning
            </Link>
          ) : null}
          <Button onClick={() => setImporting(true)}>
            <FileSpreadsheet className="size-4" />
            Import from a sheet
          </Button>
        </div>
      </div>

      <Panel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted">{track.name}</p>
            <p className="mt-1 text-[30px] font-semibold leading-none tracking-tight tabular">
              {Math.round(pct)}%<span className="ml-2 text-[14px] font-medium text-muted">{finished} of {all.length} topics finished</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REVIEW_STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setFilter(filter === s.value ? "all" : s.value)}
                aria-pressed={filter === s.value}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition-colors",
                  filter === s.value ? PILL[s.value] : "border-line text-muted hover:text-fg",
                )}
              >
                <span className={cn("size-1.5 rounded-full", DOT[s.value])} />
                {s.label} <span className="tabular">{count(s.value)}</span>
              </button>
            ))}
          </div>
        </div>
        <Progress value={pct} tone="green" className="mt-4 h-2" label={`${track.name} progress`} />
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{track.basis}</p>

        <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {subjects.map((s) => {
            const topics = s.sections.flatMap((sec) => sec.topics);
            const done = topics.filter((t) => t.status === "finished").length;
            const active = subjectKey === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSubjectKey(active ? "all" : s.key)}
                aria-pressed={active}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  active ? "border-accent bg-accent-soft/50" : "border-line hover:border-line-strong hover:bg-hover/40",
                )}
              >
                <span className="flex items-center gap-2 text-[13px] font-medium">
                  <span className={cn("h-3 w-1 rounded-full", SUBJECT_BAR[s.color] ?? "bg-accent")} />
                  <span className="truncate">{s.name}</span>
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <Progress value={topics.length ? (done / topics.length) * 100 : 0} className="flex-1" label={`${s.name} progress`} />
                  <span className="tabular text-[12px] text-muted">
                    {done}/{topics.length}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Panel>

      {upNext ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-accent/25 bg-accent-soft px-4 py-3">
          <BookOpenCheck className="size-5 shrink-0 text-accent-text" />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-accent-text">{upNext.topic.status === "not_started" ? "Up next" : upNext.topic.status === "review" ? "Needs review" : "Continue"}</p>
            <p className="truncate text-[14px] font-medium">
              {upNext.topic.name} <span className="font-normal text-muted">· {upNext.where}</span>
            </p>
          </div>
          {upNext.topic.sources[0] || upNext.topic.url ? (
            <a href={upNext.topic.url ?? upNext.topic.sources[0]!.url} target="_blank" rel="noreferrer" className={buttonClass("primary", "sm")}>
              {upNext.topic.sources[0]?.kind === "video" && !upNext.topic.url ? <Play className="size-3.5" /> : <ExternalLink className="size-3.5" />}
              Open source
            </a>
          ) : null}
          {upNext.topic.status === "not_started" ? (
            <Button size="sm" onClick={() => changeStatus(upNext.topic, "in_progress")}>
              Start it
            </Button>
          ) : (
            <Button size="sm" onClick={() => changeStatus(upNext.topic, "finished")}>
              Mark finished
            </Button>
          )}
        </div>
      ) : all.length ? (
        <Notice title="Everything is finished">Every topic here is marked finished. Mark the ones you want to revisit as "Needs review".</Notice>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search topics</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search topics or notes" className="pl-9" />
        </label>
        <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="sm:w-52" aria-label="Show">
          <option value="all">All topics</option>
          <option value="open">Not finished yet</option>
          {REVIEW_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </div>

      {visible.length === 0 ? (
        <Panel>
          <EmptyState mascot="thinking" title="No topics match" description="Try another word or show all topics." action={<Button onClick={() => { setQuery(""); setFilter("all"); }}>Show all</Button>} />
        </Panel>
      ) : (
        visible.map((s) => (
          <section key={s.key} className="space-y-4">
            {subjectKey === "all" ? (
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
                <span className={cn("h-4 w-1 rounded-full", SUBJECT_BAR[s.color] ?? "bg-accent")} />
                {s.name}
              </h2>
            ) : null}
            {s.sections.map((sec) => (
              <div key={sec.key}>
                <div className="mb-2 flex items-center gap-3">
                  <h3 className="text-[13px] font-semibold">{sec.name}</h3>
                  <span className="tabular text-[12px] text-muted">
                    {sec.done}/{sec.total}
                  </span>
                  <Progress value={sec.total ? (sec.done / sec.total) * 100 : 0} tone="green" className="hidden w-24 sm:block" label={`${sec.name} progress`} />
                  {s.key !== IMPORTED ? (
                    <button
                      type="button"
                      onClick={() => setAdding({ subject: s.key, section: sec.key, sectionName: sec.name })}
                      className="ml-auto inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-fg"
                    >
                      <Plus className="size-3.5" />
                      Add topic
                    </button>
                  ) : null}
                </div>
                <Panel className="divide-y divide-line overflow-hidden">
                  {sec.topics.map((t) => (
                    <TopicRow
                      key={t.itemKey}
                      topic={t}
                      trackShort={track.short}
                      onStatus={(status) => changeStatus(t, status)}
                      onEdit={() => setEditing(t)}
                      onDelete={async () => {
                        const result = await deleteReviewTopic({ itemKey: t.itemKey });
                        if (!result.ok) toast.error(result.error);
                        else toast.success("Topic removed.");
                      }}
                    />
                  ))}
                  {sec.topics.length === 0 ? <p className="px-4 py-3 text-[13px] text-muted">No topics in this section yet.</p> : null}
                </Panel>
              </div>
            ))}
          </section>
        ))
      )}

      <DetailsDialog topic={editing} trackKey={track.key} onClose={() => setEditing(null)} />
      <AddTopicDialog target={adding} trackKey={track.key} onClose={() => setAdding(null)} />
      <ImportDialog open={importing} trackKey={track.key} trackName={track.name} onClose={() => setImporting(false)} />
    </div>
  );
}

function SourceChip({ source }: { source: ReviewSource }) {
  const Icon = source.kind === "video" ? Play : source.kind === "practice" ? ClipboardCheck : FileText;
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      title={`${source.title} (${source.publisher})`}
      className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[12px] text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <Icon className="size-3 shrink-0" />
      <span className="truncate">
        <span className="font-medium text-fg/90">{source.title}</span>
        <span className="text-faint"> · {source.publisher}</span>
      </span>
    </a>
  );
}

function TopicRow({
  topic,
  trackShort,
  onStatus,
  onEdit,
  onDelete,
}: {
  topic: TopicView;
  trackShort: string;
  onStatus: (status: ReviewStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const ask = `Teach me ${topic.name} for the ${trackShort}, with worked examples.`;
  return (
    <div className="flex items-start gap-3 px-3 py-3 sm:gap-4 sm:px-4">
      <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
        <Menu
          align="start"
          trigger={
            <button
              type="button"
              aria-label={`Status: ${STATUS_LABEL[topic.status]}. Change status`}
              className={cn(
                "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center gap-1.5 rounded-full border text-[12px] font-medium transition-colors sm:h-7 sm:w-auto sm:justify-start sm:px-2.5",
                PILL[topic.status],
              )}
            >
              <span className={cn("size-2 rounded-full sm:size-1.5", DOT[topic.status])} />
              <span className="hidden w-[5.6rem] text-left sm:inline">{STATUS_LABEL[topic.status]}</span>
            </button>
          }
        >
          {REVIEW_STATUSES.map((s) => (
            <MenuItem key={s.value} onSelect={() => onStatus(s.value)} icon={<span className={cn("ml-1 size-2 rounded-full", DOT[s.value])} />}>
              {s.label}
            </MenuItem>
          ))}
        </Menu>
        <div className="min-w-0 flex-1">
          <p className={cn("text-[14px] font-medium leading-snug", topic.status === "finished" && "text-muted")}>{topic.name}</p>
          {topic.note ? (
            <p className="mt-0.5 flex items-start gap-1 text-[12.5px] text-muted">
              <StickyNote className="mt-0.5 size-3 shrink-0" />
              <span className="whitespace-pre-wrap">{topic.note}</span>
            </p>
          ) : null}
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {topic.sources.map((s) => (
              <SourceChip key={s.url} source={s} />
            ))}
            {topic.url ? <SourceChip source={{ url: topic.url, title: "My link", publisher: hostname(topic.url), kind: "article" }} /> : null}
            {topic.practice ? (
              <Link
                href={`/review/abstract?type=${topic.practice}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent-soft px-2 py-1 text-[12px] font-medium text-accent-text hover:border-accent"
              >
                <Shapes className="size-3" />
                Practise in Northstar
              </Link>
            ) : null}
            {topic.sources.length === 0 && !topic.url && !topic.practice ? (
              <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-[12px] text-faint hover:text-fg">
                <Link2 className="size-3" />
                No source yet. Add your own link
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="-mr-1 flex shrink-0 items-center">
        <Menu
          trigger={
            <Button variant="ghost" size="icon" className="size-8" aria-label={`More for ${topic.name}`}>
              <MoreHorizontal className="size-4" />
            </Button>
          }
        >
          <MenuItem icon={<PenLine />} onSelect={() => (window.location.href = `/whiteboard?ask=${encodeURIComponent(ask)}`)}>
            Learn it with Lumi
          </MenuItem>
          <MenuItem icon={<ClipboardCheck />} onSelect={() => (window.location.href = `/practice/new?topic=${encodeURIComponent(topic.name)}`)}>
            Make a practice test
          </MenuItem>
          <MenuItem icon={<StickyNote />} onSelect={onEdit}>
            {topic.custom ? "Edit topic, note and link" : "Add a note or my own link"}
          </MenuItem>
          {topic.custom ? (
            <>
              <MenuSeparator />
              <MenuItem danger icon={<Trash2 />} onSelect={onDelete}>
                Delete topic
              </MenuItem>
            </>
          ) : null}
        </Menu>
      </div>
    </div>
  );
}

function DetailsDialog({ topic, trackKey, onClose }: { topic: TopicView | null; trackKey: string; onClose: () => void }) {
  const toast = useToast();
  const [name, setName] = React.useState("");
  const [note, setNote] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    if (!topic) return;
    setName(topic.name);
    setNote(topic.note ?? "");
    setUrl(topic.url ?? "");
  }, [topic]);

  async function save() {
    if (!topic) return;
    setSaving(true);
    const result = await saveReviewDetails({ track: trackKey, itemKey: topic.itemKey, note, url, ...(topic.custom ? { name } : {}) });
    setSaving(false);
    if (!result.ok) return toast.error(result.error);
    toast.success("Saved.");
    onClose();
  }

  return (
    <Dialog
      open={Boolean(topic)}
      onOpenChange={(open) => !open && onClose()}
      title={topic?.custom ? "Edit topic" : (topic?.name ?? "Topic")}
      description={topic?.custom ? undefined : "Your note and link show on this topic. The built-in sources stay."}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} loading={saving}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {topic?.custom ? (
          <Field label="Topic" htmlFor="review-name">
            <Input id="review-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          </Field>
        ) : null}
        <Field label="Note" htmlFor="review-note" optional hint="Formulas to remember, pages in your reviewer, what confused you.">
          <Textarea id="review-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
        </Field>
        <Field label="My link" htmlFor="review-url" optional hint="A video, reviewer page or notes you learn this from.">
          <Input id="review-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url" />
        </Field>
      </div>
    </Dialog>
  );
}

function AddTopicDialog({
  target,
  trackKey,
  onClose,
}: {
  target: { subject: string; section: string; sectionName: string } | null;
  trackKey: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const [name, setName] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    if (target) {
      setName("");
      setUrl("");
    }
  }, [target]);

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!target) return;
    setSaving(true);
    const result = await addReviewTopic({ track: trackKey, subjectKey: target.subject, sectionKey: target.section, name, url });
    setSaving(false);
    if (!result.ok) return toast.error(result.error);
    toast.success("Topic added.");
    onClose();
  }

  return (
    <Dialog
      open={Boolean(target)}
      onOpenChange={(open) => !open && onClose()}
      title={`Add a topic to ${target?.sectionName ?? ""}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => save()} loading={saving} disabled={!name.trim()}>
            Add topic
          </Button>
        </>
      }
    >
      <form onSubmit={save} className="space-y-4">
        <Field label="Topic" htmlFor="new-topic">
          <Input id="new-topic" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoFocus />
        </Field>
        <Field label="Source link" htmlFor="new-topic-url" optional hint="Where you'll learn it: a video, an article or a reviewer page.">
          <Input id="new-topic-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url" />
        </Field>
      </form>
    </Dialog>
  );
}

type Preview = { found: number; matched: number; finished: number; unmatched: string[]; unmatchedCount: number; mocks: string[]; mockCount: number };

function ImportDialog({ open, trackKey, trackName, onClose }: { open: boolean; trackKey: string; trackName: string; onClose: () => void }) {
  const toast = useToast();
  const [how, setHow] = React.useState<"link" | "paste">("link");
  const [link, setLink] = React.useState("");
  const [text, setText] = React.useState("");
  const [preview, setPreview] = React.useState<Preview | null>(null);
  const [addUnmatched, setAddUnmatched] = React.useState(true);
  const [addMocks, setAddMocks] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setPreview(null);
      setError(null);
    }
  }, [open]);

  const input = how === "link" ? { link } : { text };

  async function check() {
    setBusy(true);
    setError(null);
    const result = await importReviewSheet({ track: trackKey, ...input, apply: false, addUnmatched: false });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setPreview(result.data);
  }

  async function apply() {
    setBusy(true);
    const result = await importReviewSheet({ track: trackKey, ...input, apply: true, addUnmatched, addMocks });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    const { matched, unmatchedCount, mockCount } = result.data;
    const extras = [
      addUnmatched && unmatchedCount ? `${Math.min(200, unmatchedCount)} of your own topic${unmatchedCount === 1 ? "" : "s"}` : "",
      addMocks && mockCount ? `${mockCount} mock exam${mockCount === 1 ? "" : "s"}` : "",
    ].filter(Boolean);
    toast.success(`Brought in the status of ${matched} topic${matched === 1 ? "" : "s"}${extras.length ? ` and added ${extras.join(" and ")}` : ""}.`);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      size="lg"
      title={`Import progress into ${trackName}`}
      description="Brings in the status of each topic from a review sheet like yours: a topic, then its status (Finished, Haven't Started…), then a link."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          {preview ? (
            <Button variant="primary" onClick={apply} loading={busy} disabled={preview.matched === 0 && !(addUnmatched && preview.unmatchedCount) && !(addMocks && preview.mockCount)}>
              Import
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button variant="primary" onClick={check} loading={busy} disabled={how === "link" ? !link.trim() : !text.trim()}>
              Check the sheet
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <Segmented
          label="Import from"
          value={how}
          onChange={(v) => {
            setHow(v);
            setPreview(null);
            setError(null);
          }}
          options={[
            { value: "link", label: "Google Sheets link" },
            { value: "paste", label: "Paste cells" },
          ]}
        />
        {how === "link" ? (
          <Field label="Sheet link" htmlFor="sheet-link" hint={'The sheet must be shared as "Anyone with the link". Every tab is read.'}>
            <Input
              id="sheet-link"
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setPreview(null);
              }}
              placeholder="https://docs.google.com/spreadsheets/d/…"
              inputMode="url"
            />
          </Field>
        ) : (
          <Field label="Copied cells" htmlFor="sheet-text" hint="In Google Sheets, select the whole tracker (Ctrl+A), copy it, and paste it here. Works for private sheets too.">
            <Textarea
              id="sheet-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setPreview(null);
              }}
              className="min-h-40 font-mono text-[12px]"
            />
          </Field>
        )}
        {error ? <Notice tone="red">{error}</Notice> : null}
        {preview ? (
          <div className="rounded-xl border border-line p-4 text-[13.5px]">
            <p>
              Found <strong>{preview.found}</strong> topics with a status. <strong>{preview.matched}</strong> match this tracker
              {preview.finished ? `, ${preview.finished} of them finished` : ""}.
            </p>
            {preview.matched ? <p className="mt-1 text-[12.5px] text-muted">Their status here takes the sheet's, except that "Haven't started" never undoes progress you already have, so you can import several sheets one after another.</p> : null}
            {preview.unmatchedCount ? (
              <div className="mt-3">
                <p className="text-[13px]">
                  {preview.unmatchedCount} {preview.unmatchedCount === 1 ? "isn't" : "aren't"} in this tracker:
                </p>
                <p className="mt-1 line-clamp-3 text-[12.5px] text-muted">{preview.unmatched.join(", ")}</p>
                <div className="mt-3 flex items-center gap-2.5">
                  <Checkbox checked={addUnmatched} onChange={setAddUnmatched} label='Add them as my own topics under "From your sheet"' />
                  <span className="text-[13px]" aria-hidden="true">
                    Add them as my own topics under &ldquo;From your sheet&rdquo;
                  </span>
                </div>
              </div>
            ) : null}
            {preview.mockCount ? (
              <div className="mt-3">
                <p className="text-[13px]">
                  {preview.mockCount} mock exam {preview.mockCount === 1 ? "link" : "links"}:
                </p>
                <p className="mt-1 line-clamp-3 text-[12.5px] text-muted">{preview.mocks.join(", ")}</p>
                <div className="mt-3 flex items-center gap-2.5">
                  <Checkbox checked={addMocks} onChange={setAddMocks} label='Add them under "Mock exams" in each subject' />
                  <span className="text-[13px]" aria-hidden="true">
                    Add them under &ldquo;Mock exams&rdquo; in each subject
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] text-muted">Only you see these links. Each one opens the file in your own Google Drive.</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
