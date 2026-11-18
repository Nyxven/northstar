"use client";

import * as React from "react";
import { Bookmark, BookmarkCheck, CheckCheck, ExternalLink, Newspaper, RefreshCw, ShieldCheck, ShieldAlert } from "lucide-react";
import { markAllAnnouncementsRead, setAnnouncementState } from "@/lib/actions/updates";
import { runAiTask } from "@/lib/ai-task";
import { formatDate, relativeDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Badge, EmptyState, Notice, Panel, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type UpdateItem = {
  id: string;
  title: string;
  institution: string;
  category: string;
  summary: string;
  eligibility: string | null;
  announcedOn: string | null;
  deadline: string | null;
  deadlineEvidence: string | null;
  sourceUrl: string;
  sourceName: string;
  sourceType: string;
  verification: string;
  lastVerified: string;
  saved: boolean;
  read: boolean;
};

const CATEGORY_LABEL: Record<string, string> = { admissions: "Admissions", cet: "Entrance exam", scholarship: "Scholarship", other: "Other" };

export function UpdatesFeed({
  items,
  today,
  searchReady,
  lastRun,
}: {
  items: UpdateItem[];
  today: string;
  searchReady: boolean;
  lastRun: string | null;
}) {
  const toast = useToast();
  const [view, setView] = React.useState<"all" | "unread" | "saved">("all");
  const [category, setCategory] = React.useState("all");
  const [institution, setInstitution] = React.useState("all");
  const [local, setLocal] = React.useState<Record<string, { saved?: boolean; read?: boolean }>>({});
  const [checking, startChecking] = React.useTransition();
  const [, startTransition] = React.useTransition();

  const state = (item: UpdateItem) => ({ saved: local[item.id]?.saved ?? item.saved, read: local[item.id]?.read ?? item.read });
  const institutions = [...new Set(items.map((i) => i.institution))].sort();
  const filtered = items.filter((item) => {
    const s = state(item);
    if (view === "unread" && s.read) return false;
    if (view === "saved" && !s.saved) return false;
    if (category !== "all" && item.category !== category) return false;
    if (institution !== "all" && item.institution !== institution) return false;
    return true;
  });
  const unreadCount = items.filter((i) => !state(i).read).length;

  function update(item: UpdateItem, change: { saved?: boolean; read?: boolean }) {
    setLocal((l) => ({ ...l, [item.id]: { ...l[item.id], ...change } }));
    startTransition(async () => {
      const result = await setAnnouncementState({ id: item.id, ...change });
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <>
      {!searchReady ? (
        <Notice tone="amber" title="Automatic checking is not connected" className="mb-5">
          The monitor needs a Tavily search key (TAVILY_API_KEY) on the server. Updates already collected still show below.
        </Notice>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented
          label="Show"
          value={view}
          onChange={setView}
          options={[
            { value: "all", label: "All" },
            { value: "unread", label: `Unread${unreadCount ? ` · ${unreadCount}` : ""}` },
            { value: "saved", label: "Saved" },
          ]}
        />
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className="w-auto min-w-36">
          <option value="all">All categories</option>
          <option value="admissions">Admissions</option>
          <option value="cet">Entrance exams</option>
          <option value="scholarship">Scholarships</option>
        </Select>
        {institutions.length > 1 ? (
          <Select value={institution} onChange={(e) => setInstitution(e.target.value)} aria-label="Filter by institution" className="w-auto min-w-44 max-w-60">
            <option value="all">All institutions</option>
            {institutions.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </Select>
        ) : null}
        <div className="flex-1" />
        {unreadCount > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const ids = items.filter((i) => !state(i).read).map((i) => i.id);
              setLocal((l) => Object.fromEntries([...Object.entries(l), ...ids.map((id) => [id, { ...l[id], read: true }])]));
              startTransition(async () => {
                const result = await markAllAnnouncementsRead({ ids: ids.slice(0, 200) });
                if (!result.ok) toast.error(result.error);
              });
            }}
          >
            <CheckCheck className="size-4" />
            Mark all read
          </Button>
        ) : null}
        {searchReady ? (
          <Button
            variant="secondary"
            size="sm"
            loading={checking}
            onClick={() =>
              startChecking(async () => {
                const result = await runAiTask("updates", {});
                if (!result.ok) return toast.error(result.error);
                toast.success(result.data.added ? `${result.data.added} new update${result.data.added === 1 ? "" : "s"} found.` : "Checked. Nothing new right now.");
              })
            }
          >
            {!checking ? <RefreshCw className="size-3.5" /> : null}
            Check now
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <Panel>
          <EmptyState mascot="thinking"
            icon={<Newspaper />}
            title={items.length === 0 ? "No updates collected yet" : "Nothing here"}
            description={
              items.length === 0
                ? "Official admissions and scholarship announcements appear here after the daily check runs."
                : view === "saved"
                  ? "Save an update to keep it here."
                  : "Try a different filter."
            }
          />
        </Panel>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const s = state(item);
            const official = item.verification === "official";
            return (
              <Panel key={item.id} className={cn("p-4 transition-colors sm:p-5", !s.read && "border-accent/30")}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      {!s.read ? <span className="size-1.5 rounded-full bg-accent" aria-label="Unread" /> : null}
                      <Badge tone="blue">{CATEGORY_LABEL[item.category] ?? "Update"}</Badge>
                      {official ? (
                        <Badge tone="green">
                          <ShieldCheck className="size-3" />
                          Official source
                        </Badge>
                      ) : (
                        <Badge tone="amber">
                          <ShieldAlert className="size-3" />
                          {item.sourceType === "social" ? "Social post · unverified" : "Unverified · not an official site"}
                        </Badge>
                      )}
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => !s.read && update(item, { read: true })}
                      className="text-[15px] font-semibold leading-snug tracking-tight hover:text-accent-text"
                    >
                      {item.title}
                    </a>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.institution}
                      {item.announcedOn ? ` · Published ${formatDate(item.announcedOn)}` : ""}
                    </p>
                    {item.summary ? <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">{item.summary}</p> : null}
                    {item.eligibility ? (
                      <p className="mt-2 text-[13px]">
                        <span className="font-medium">Who can apply: </span>
                        <span className="text-muted">{item.eligibility}</span>
                      </p>
                    ) : null}
                    {item.deadline ? (
                      <div className="mt-3 rounded-xl border border-line bg-bg/40 px-3.5 py-2.5 text-[13px]">
                        <p>
                          <span className="font-medium">Deadline stated by the source: {formatDate(item.deadline)}</span>
                          <span className="text-muted"> · {relativeDay(item.deadline, today)}</span>
                        </p>
                        {item.deadlineEvidence ? <p className="mt-1 text-xs italic text-muted">“{item.deadlineEvidence}”</p> : null}
                        {!official ? <p className="mt-1 text-xs text-amber">Confirm this date on the official website before relying on it.</p> : null}
                      </div>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint">
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !s.read && update(item, { read: true })}
                        className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline"
                      >
                        Open original on {item.sourceName}
                        <ExternalLink className="size-3" />
                      </a>
                      <span>Last checked {item.lastVerified}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <Button variant="ghost" size="icon" className="size-8" aria-label={s.saved ? "Remove from saved" : "Save update"} aria-pressed={s.saved} onClick={() => update(item, { saved: !s.saved })}>
                      {s.saved ? <BookmarkCheck className="size-4 text-accent-text" /> : <Bookmark className="size-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" aria-label={s.read ? "Mark as unread" : "Mark as read"} onClick={() => update(item, { read: !s.read })}>
                      <CheckCheck className={cn("size-4", s.read && "text-faint")} />
                    </Button>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-faint">
        {lastRun ? `Last automatic check: ${lastRun}. ` : ""}Northstar searches official university and government websites daily and links every item to its source.
        Summaries and dates are extracted automatically and can be incomplete. A deadline is only shown when the source states it word for word.
        Facebook is not read directly (it requires login and does not permit automated collection); public posts only appear if a search engine has indexed them, and are marked unverified.
      </p>
    </>
  );
}
