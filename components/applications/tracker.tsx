"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ExternalLink, Plus, Quote, ShieldAlert, ShieldCheck } from "lucide-react";
import { saveApplication } from "@/lib/actions/applications";
import { formatDate, relativeDay } from "@/lib/dates";
import { STATE_LABEL, type Period, type PeriodMilestone, type PeriodState } from "@/lib/periods";
import { cn, hostname } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, Notice, Panel, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type TrackerRow = {
  key: string;
  name: string;
  short: string;
  exam: string | null;
  kind: "school" | "scholarship";
  website: string;
  period: Period | null;
  state: PeriodState;
  daysLeft: number | null;
  next: PeriodMilestone | null;
  applicationId: string | null;
};

const ORDER: PeriodState[] = ["closing", "open", "upcoming", "rolling", "unknown", "closed"];
const TONE: Record<PeriodState, "red" | "amber" | "green" | "blue" | "neutral"> = {
  closing: "amber",
  open: "green",
  upcoming: "blue",
  rolling: "green",
  unknown: "neutral",
  closed: "neutral",
};
const GROUP_TITLE: Record<PeriodState, string> = {
  closing: "Closing soon",
  open: "Open now",
  upcoming: "Opening soon",
  rolling: "Open all year",
  unknown: "Not announced yet",
  closed: "Closed for this cycle",
};

function ago(iso: string | null) {
  if (!iso) return "not yet";
  const hours = Math.round((Date.now() - Date.parse(iso)) / 3600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function DeadlineTracker({ rows, today, ready }: { rows: TrackerRow[]; today: string; ready: boolean }) {
  const [filter, setFilter] = React.useState<"all" | "school" | "scholarship" | "mine">("all");
  const shown = rows.filter((r) => (filter === "all" ? true : filter === "mine" ? Boolean(r.applicationId) : r.kind === filter));
  const groups = ORDER.map((state) => ({ state, rows: shown.filter((r) => r.state === state).sort(sortRows) })).filter((g) => g.rows.length > 0);
  const closing = rows.filter((r) => r.state === "closing").length;

  return (
    <>
      {!ready ? (
        <Notice tone="amber" title="Daily checks are paused" className="mb-4">
          Web search (TAVILY_API_KEY) is not connected, so the dates below are the last ones confirmed and won&apos;t refresh until it is.
        </Notice>
      ) : null}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          {closing > 0 ? `${closing} closing within three weeks. ` : ""}
          Each date links to where it was found. Always confirm on the school&apos;s site before paying or submitting.
        </p>
        <Segmented
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "school", label: "Schools" },
            { value: "scholarship", label: "Scholarships" },
            { value: "mine", label: "Mine" },
          ]}
        />
      </div>

      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.state} aria-labelledby={`group-${group.state}`}>
            <h2 id={`group-${group.state}`} className="mb-2 text-[13px] font-semibold">
              {GROUP_TITLE[group.state]} <span className="tabular font-normal text-muted">{group.rows.length}</span>
            </h2>
            <Panel className="divide-y divide-line overflow-hidden">
              {group.rows.map((row) => (
                <TrackerItem key={row.key} row={row} today={today} />
              ))}
            </Panel>
          </section>
        ))}
        {groups.length === 0 ? <p className="text-[13px] text-muted">Nothing here yet. Add schools to your applications to see them under Mine.</p> : null}
      </div>
    </>
  );
}

function sortRows(a: TrackerRow, b: TrackerRow) {
  const da = a.period?.closesOn ?? a.next?.date ?? "9999";
  const dbb = b.period?.closesOn ?? b.next?.date ?? "9999";
  return a.state === "closed" ? dbb.localeCompare(da) : da.localeCompare(dbb) || a.name.localeCompare(b.name);
}

function TrackerItem({ row, today }: { row: TrackerRow; today: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [busy, startTransition] = React.useTransition();
  const p = row.period;

  function track() {
    startTransition(async () => {
      const result = await saveApplication({
        category: row.kind === "scholarship" ? "scholarship" : "college",
        institution: row.name,
        website: row.website,
        status: "Interested",
        links: [],
        withChecklist: true,
      });
      if (!result.ok) return toast.error(result.error);
      toast.success(`${row.short} added to your applications. Its tracked dates show up there automatically.`);
      router.push(`/applications/${result.data.id}`);
    });
  }

  const range =
    p?.opensOn && p.closesOn
      ? `${formatDate(p.opensOn, "short")} – ${formatDate(p.closesOn)}`
      : p?.closesOn
        ? `Until ${formatDate(p.closesOn)}`
        : p?.opensOn
          ? `From ${formatDate(p.opensOn)}`
          : null;

  return (
    <div className="px-4 py-3.5 sm:px-5">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-w-0 flex-1 basis-60 items-start gap-2 text-left">
          <ChevronDown className={cn("mt-0.5 size-4 shrink-0 text-faint transition-transform", open && "rotate-180")} />
          <span className="min-w-0">
            <span className="block text-sm font-medium">
              {row.name}
              {row.exam ? <span className="font-normal text-muted"> · {row.exam}</span> : null}
            </span>
            <span className="mt-0.5 block text-xs text-muted">
              {range ?? (row.state === "unknown" ? "No dates for AY 2027-2028 found yet" : p?.rolling ? "Applications accepted any time" : "")}
              {p?.cycle ? ` · ${p.cycle}` : ""}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone={row.state === "closing" && (row.daysLeft ?? 99) <= 7 ? "red" : TONE[row.state]}>
            {row.state === "closing" || row.state === "open"
              ? row.daysLeft === 0
                ? "Closes today"
                : row.daysLeft !== null
                  ? `${row.daysLeft} day${row.daysLeft === 1 ? "" : "s"} left`
                  : STATE_LABEL[row.state]
              : STATE_LABEL[row.state]}
          </Badge>
          {row.applicationId ? (
            <Link href={`/applications/${row.applicationId}`} className="inline-flex h-8 items-center gap-1.5 px-2 text-xs font-medium text-green hover:underline">
              <Check className="size-3.5" />
              In your tracker
            </Link>
          ) : (
            <Button variant="secondary" size="sm" loading={busy} onClick={track}>
              <Plus className="size-3.5" />
              Track
            </Button>
          )}
        </div>
      </div>

      {row.next && row.state !== "closed" ? (
        <p className="ml-6 mt-1.5 text-[12.5px]">
          <span className="text-muted">Next:</span> <span className="font-medium">{row.next.label}</span>{" "}
          <span className="text-muted">
            · {formatDate(row.next.date, "weekday")} ({relativeDay(row.next.date, today)})
          </span>
        </p>
      ) : null}

      {open ? (
        <div className="ml-6 mt-3 space-y-3 rounded-xl bg-bg/60 p-3.5 text-[12.5px]">
          {p && p.milestones.length > 0 ? (
            <ol className="space-y-2">
              {[...p.milestones]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((m) => (
                  <li key={`${m.kind}-${m.date}-${m.label}`} className={cn("grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3", m.date < today && "opacity-60")}>
                    <span className="tabular text-muted">{formatDate(m.date, "short")}</span>
                    <span>
                      <span className="font-medium">{m.label}</span>
                      {m.evidence ? (
                        <span className="mt-0.5 flex gap-1.5 text-muted">
                          <Quote className="mt-0.5 size-3 shrink-0" />
                          <span className="italic">{m.evidence}</span>
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
            </ol>
          ) : (
            <p className="text-muted">{p?.rolling ? "No fixed dates: this school accepts applications any time." : "No dates found yet for this cycle. The tracker checks again every morning."}</p>
          )}
          {p?.note ? <p className="text-muted">{p.note}</p> : null}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-2.5 text-xs text-muted">
            {p?.sourceUrl ? (
              <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-text hover:underline">
                Source: {p.sourceName ?? hostname(p.sourceUrl)}
                <ExternalLink className="size-3" />
              </a>
            ) : (
              <a href={row.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-text hover:underline">
                Official site: {hostname(row.website)}
                <ExternalLink className="size-3" />
              </a>
            )}
            {p ? (
              <span className="inline-flex items-center gap-1">
                {p.verification === "official" ? <ShieldCheck className="size-3.5 text-green" /> : <ShieldAlert className="size-3.5 text-amber" />}
                {p.verification === "official" ? "From the official site" : "Not confirmed on the official site"}
              </span>
            ) : null}
            <span>Checked {ago(p?.checkedAt ?? null)}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
