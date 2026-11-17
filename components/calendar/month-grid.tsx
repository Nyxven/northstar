"use client";

import * as React from "react";
import { addDays, startOfMonth, startOfWeek } from "@/lib/dates";
import { cn } from "@/lib/utils";

export type CalendarKind = "deadline" | "exam" | "opens" | "task" | "review" | "reminder" | "personal";

export type CalendarItem = {
  id: string;
  date: string;
  title: string;
  kind: CalendarKind;
  time?: string | null;
  href?: string;
  done?: boolean;
  /** Present for entries the user created on the calendar and can edit there. */
  eventId?: string;
  subtitle?: string;
};

export const KIND_META: Record<CalendarKind, { label: string; dot: string; chip: string }> = {
  deadline: { label: "Deadline", dot: "bg-red", chip: "bg-red-soft text-red" },
  exam: { label: "Exam", dot: "bg-amber", chip: "bg-amber-soft text-amber" },
  opens: { label: "Opens", dot: "bg-green", chip: "bg-green-soft text-green" },
  task: { label: "Task", dot: "bg-muted", chip: "bg-hover text-muted" },
  review: { label: "Review", dot: "bg-accent", chip: "bg-accent-soft text-accent-text" },
  reminder: { label: "Reminder", dot: "bg-accent", chip: "bg-accent-soft text-accent-text" },
  personal: { label: "Personal", dot: "bg-faint", chip: "bg-hover text-muted" },
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function groupByDate(items: CalendarItem[]) {
  const map = new Map<string, CalendarItem[]>();
  for (const item of items) {
    const list = map.get(item.date);
    if (list) list.push(item);
    else map.set(item.date, [item]);
  }
  return map;
}

/** Six-week month grid. Phones show dots; larger screens show the first few titles. */
export function MonthGrid({
  month,
  today,
  items,
  selected,
  onSelect,
}: {
  month: string;
  today: string;
  items: CalendarItem[];
  selected: string | null;
  onSelect: (date: string) => void;
}) {
  const byDate = React.useMemo(() => groupByDate(items), [items]);
  const first = startOfWeek(startOfMonth(month));
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const monthPrefix = month.slice(0, 7);
  /* Drop the trailing week when it belongs entirely to the next month. */
  const visible = days[35]?.slice(0, 7) === monthPrefix ? days : days.slice(0, 35);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="grid grid-cols-7 border-b border-line">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-2 text-center text-[11px] font-medium uppercase tracking-wide text-faint">
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {visible.map((date, index) => {
          const inMonth = date.slice(0, 7) === monthPrefix;
          const dayItems = byDate.get(date) ?? [];
          const isToday = date === today;
          const isSelected = date === selected;
          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelect(date)}
              aria-pressed={isSelected}
              aria-label={`${date}${dayItems.length ? `, ${dayItems.length} ${dayItems.length === 1 ? "item" : "items"}` : ""}`}
              className={cn(
                "relative flex min-h-14 flex-col items-stretch gap-1 border-line p-1.5 text-left transition-colors duration-200 sm:min-h-24 sm:p-2",
                index % 7 !== 6 && "border-r",
                index < visible.length - 7 && "border-b",
                isSelected ? "bg-accent-soft" : "hover:bg-hover",
                !inMonth && "opacity-40",
              )}
            >
              <span
                className={cn(
                  "tabular grid size-6 place-items-center self-center rounded-full text-xs sm:self-start",
                  isToday ? "bg-accent font-semibold text-white" : "text-muted",
                )}
              >
                {Number(date.slice(8))}
              </span>
              <span className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                {dayItems.slice(0, 4).map((item) => (
                  <span key={item.id} className={cn("size-1.5 rounded-full", KIND_META[item.kind].dot)} />
                ))}
              </span>
              <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {dayItems.slice(0, 2).map((item) => (
                  <span
                    key={item.id}
                    className={cn(
                      "truncate rounded px-1.5 py-0.5 text-[11px] font-medium leading-tight",
                      KIND_META[item.kind].chip,
                      item.done && "line-through opacity-60",
                    )}
                  >
                    {item.title}
                  </span>
                ))}
                {dayItems.length > 2 ? <span className="px-1.5 text-[11px] text-faint">+{dayItems.length - 2} more</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
