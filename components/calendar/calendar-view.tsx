"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarPlus, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { deleteEvent, saveEvent } from "@/lib/actions/events";
import { EVENT_KINDS } from "@/lib/constants";
import { addDays, addMonths, formatDate, formatTime, monthLabel, relativeDay, startOfMonth, startOfWeek } from "@/lib/dates";
import type { EventRow } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { EmptyState, Panel, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { KIND_META, MonthGrid, groupByDate, type CalendarItem } from "./month-grid";

type View = "month" | "week" | "agenda";
const VIEW_KEY = "northstar-calendar-view";

function ItemRow({ item, onEdit }: { item: CalendarItem; onEdit: (eventId: string) => void }) {
  const meta = KIND_META[item.kind];
  const body = (
    <>
      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", meta.dot)} />
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate text-[13.5px] font-medium", item.done && "text-muted line-through")}>{item.title}</span>
        <span className="block truncate text-xs text-muted">
          {[meta.label, item.time ? formatTime(item.time) : null, item.subtitle].filter(Boolean).join(" · ")}
        </span>
      </span>
    </>
  );
  const className = "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-hover";
  if (item.eventId) {
    const id = item.eventId;
    return (
      <button type="button" className={className} onClick={() => onEdit(id)}>
        {body}
      </button>
    );
  }
  return (
    <Link href={item.href ?? "#"} className={className}>
      {body}
    </Link>
  );
}

export function CalendarView({
  items,
  events,
  subjects,
  today,
}: {
  items: CalendarItem[];
  events: EventRow[];
  subjects: { id: string; name: string }[];
  today: string;
}) {
  const [view, setView] = React.useState<View>("month");
  const [cursor, setCursor] = React.useState(today);
  const [selected, setSelected] = React.useState<string>(today);
  const [dialog, setDialog] = React.useState<{ event: EventRow | null; day: string } | null>(null);
  const byDate = React.useMemo(() => groupByDate(items), [items]);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "month" || saved === "week" || saved === "agenda") setView(saved);
      else if (window.innerWidth < 640) setView("agenda");
    } catch {
      /* ignore */
    }
  }, []);

  function changeView(next: View) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const openEdit = (eventId: string) => {
    const event = events.find((e) => e.id === eventId);
    if (event) setDialog({ event, day: event.day });
  };

  function step(direction: 1 | -1) {
    if (view === "month") setCursor(addMonths(startOfMonth(cursor), direction));
    else {
      const next = addDays(cursor, direction * 7);
      setCursor(next);
      setSelected(next);
    }
  }

  const weekStart = startOfWeek(cursor);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const heading =
    view === "month"
      ? monthLabel(cursor)
      : view === "week"
        ? `${formatDate(weekDays[0], "short")} – ${formatDate(weekDays[6], "short")}`
        : "Next 60 days";

  const agendaDays = React.useMemo(() => {
    const end = addDays(today, 60);
    return [...byDate.entries()].filter(([date]) => date >= today && date <= end).sort(([a], [b]) => a.localeCompare(b));
  }, [byDate, today]);
  const overdue = items.filter((i) => i.date < today && !i.done && (i.kind === "deadline" || i.kind === "task")).slice(-6);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <p className="mr-auto text-[15px] font-semibold tracking-tight">{heading}</p>
        {view !== "agenda" ? (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCursor(today);
                setSelected(today);
              }}
            >
              Today
            </Button>
            <Button variant="ghost" size="icon" className="size-8" aria-label={view === "month" ? "Previous month" : "Previous week"} onClick={() => step(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" className="size-8" aria-label={view === "month" ? "Next month" : "Next week"} onClick={() => step(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        ) : null}
        <Segmented
          label="Calendar view"
          value={view}
          onChange={changeView}
          options={[
            { value: "month", label: "Month" },
            { value: "week", label: "Week" },
            { value: "agenda", label: "Agenda" },
          ]}
        />
        <Button variant="primary" onClick={() => setDialog({ event: null, day: view === "agenda" ? today : selected })}>
          <Plus className="size-4" />
          Add event
        </Button>
      </div>

      {view === "month" ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <MonthGrid month={startOfMonth(cursor)} today={today} items={items} selected={selected} onSelect={setSelected} />
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-semibold">{formatDate(selected, "weekday")}</p>
              <span className="text-xs text-muted">{relativeDay(selected, today)}</span>
            </div>
            <Panel className="p-1.5">
              {(byDate.get(selected) ?? []).length === 0 ? (
                <p className="px-3 py-6 text-center text-[13px] text-muted">Nothing scheduled.</p>
              ) : (
                (byDate.get(selected) ?? []).map((item) => <ItemRow key={item.id} item={item} onEdit={openEdit} />)
              )}
              <button
                type="button"
                onClick={() => setDialog({ event: null, day: selected })}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] text-muted hover:bg-hover hover:text-fg"
              >
                <Plus className="size-4" />
                Add to this day
              </button>
            </Panel>
          </div>
        </div>
      ) : view === "week" ? (
        <div className="grid gap-2 md:grid-cols-7">
          {weekDays.map((date) => {
            const dayItems = byDate.get(date) ?? [];
            const isToday = date === today;
            return (
              <Panel key={date} className={cn("flex min-h-24 flex-col p-1.5 md:min-h-72", isToday && "border-accent/60")}>
                <button
                  type="button"
                  onClick={() => setDialog({ event: null, day: date })}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-hover"
                  aria-label={`Add event on ${formatDate(date, "long")}`}
                >
                  <span className={cn("text-xs font-medium", isToday ? "text-accent-text" : "text-muted")}>{formatDate(date, "weekday")}</span>
                  <Plus className="size-3.5 text-faint" />
                </button>
                <div className="mt-1 space-y-1">
                  {dayItems.map((item) => {
                    const chip = cn("block w-full truncate rounded-md px-2 py-1.5 text-left text-xs font-medium", KIND_META[item.kind].chip, item.done && "line-through opacity-60");
                    const label = `${item.time ? `${formatTime(item.time)} ` : ""}${item.title}`;
                    return item.eventId ? (
                      <button key={item.id} type="button" className={chip} onClick={() => openEdit(item.eventId as string)} title={label}>
                        {label}
                      </button>
                    ) : (
                      <Link key={item.id} href={item.href ?? "#"} className={chip} title={label}>
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </Panel>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {overdue.length > 0 ? (
            <section>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-red">Overdue</p>
              <Panel className="border-red/25 p-1.5">
                {overdue.map((item) => (
                  <ItemRow key={item.id} item={{ ...item, subtitle: `${formatDate(item.date, "short")} · ${relativeDay(item.date, today)}` }} onEdit={openEdit} />
                ))}
              </Panel>
            </section>
          ) : null}
          {agendaDays.length === 0 ? (
            <Panel>
              <EmptyState mascot="idle" icon={<CalendarPlus />} title="Nothing in the next 60 days" description="Deadlines, exam dates, tasks and your own events will line up here in order." />
            </Panel>
          ) : (
            agendaDays.map(([date, dayItems]) => (
              <section key={date} className="grid gap-x-5 gap-y-1.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <div className="pt-2">
                  <p className={cn("text-[13px] font-semibold", date === today && "text-accent-text")}>{formatDate(date, "weekday")}</p>
                  <p className="text-xs text-muted">{relativeDay(date, today)}</p>
                </div>
                <Panel className="p-1.5">
                  {dayItems.map((item) => (
                    <ItemRow key={item.id} item={item} onEdit={openEdit} />
                  ))}
                </Panel>
              </section>
            ))
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
        {(["deadline", "exam", "opens", "review", "task"] as const).map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span className={cn("size-2 rounded-full", KIND_META[kind].dot)} />
            {KIND_META[kind].label}
          </span>
        ))}
      </div>

      <EventDialog state={dialog} subjects={subjects} onClose={() => setDialog(null)} />
    </>
  );
}

function EventDialog({
  state,
  subjects,
  onClose,
}: {
  state: { event: EventRow | null; day: string } | null;
  subjects: { id: string; name: string }[];
  onClose: () => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [kind, setKind] = React.useState("review");
  const event = state?.event ?? null;

  React.useEffect(() => {
    if (state) {
      setError(null);
      setKind(state.event?.kind ?? "review");
    }
  }, [state]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    setError(null);
    startTransition(async () => {
      const result = await saveEvent({
        id: event?.id,
        title: text("title"),
        kind: kind as "review" | "reminder" | "personal",
        day: text("day"),
        startTime: text("startTime") || null,
        endTime: text("endTime") || null,
        notes: text("notes") || null,
        subjectId: kind === "review" ? text("subjectId") || null : null,
      });
      if (!result.ok) return setError(result.error);
      toast.success(event ? "Event updated." : "Added to your calendar.");
      onClose();
    });
  }

  return (
    <Dialog
      open={Boolean(state)}
      onOpenChange={(open) => !open && onClose()}
      title={event ? "Edit event" : "New event"}
      footer={
        <>
          {event ? (
            <Button
              variant="danger"
              className="sm:mr-auto"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteEvent({ id: event.id });
                  if (!result.ok) return setError(result.error);
                  toast.success("Event deleted.");
                  onClose();
                })
              }
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
          ) : null}
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="event-form" variant="primary" loading={pending}>
            {event ? "Save changes" : "Add event"}
          </Button>
        </>
      }
    >
      {state ? (
        <form id="event-form" key={event?.id ?? `new-${state.day}`} onSubmit={onSubmit} className="space-y-4">
          <Field label="Type" htmlFor="event-kind">
            <Select id="event-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              {EVENT_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Title" htmlFor="event-title">
            <Input id="event-title" name="title" defaultValue={event?.title ?? ""} maxLength={160} required autoFocus placeholder={kind === "review" ? "e.g. Review Algebra" : "e.g. Pick up Form 137"} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Date" htmlFor="event-day">
              <Input id="event-day" name="day" type="date" defaultValue={state.day} required />
            </Field>
            <Field label="Starts" htmlFor="event-start" optional>
              <Input id="event-start" name="startTime" type="time" defaultValue={event?.startTime ?? ""} />
            </Field>
            <Field label="Ends" htmlFor="event-end" optional>
              <Input id="event-end" name="endTime" type="time" defaultValue={event?.endTime ?? ""} />
            </Field>
          </div>
          {kind === "review" && subjects.length > 0 ? (
            <Field label="Subject" htmlFor="event-subject" optional>
              <Select id="event-subject" name="subjectId" defaultValue={event?.subjectId ?? ""}>
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
          <Field label="Notes" htmlFor="event-notes" optional>
            <Textarea id="event-notes" name="notes" defaultValue={event?.notes ?? ""} maxLength={2000} rows={3} />
          </Field>
          {error ? (
            <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
    </Dialog>
  );
}
