/**
 * Date helpers. Calendar days are handled as "YYYY-MM-DD" strings so they
 * never shift when crossing timezones; only "what day is it for this
 * student right now" depends on their timezone.
 */

export type Ymd = string;

export function isValidTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function todayIn(tz: string, at: Date = new Date()): Ymd {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function hourIn(tz: string, at: Date = new Date()): number {
  const hour = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(at);
  return Number(hour) % 24;
}

function toUtc(ymd: Ymd): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

function fromUtc(date: Date): Ymd {
  return date.toISOString().slice(0, 10);
}

export function addDays(ymd: Ymd, days: number): Ymd {
  const date = toUtc(ymd);
  date.setUTCDate(date.getUTCDate() + days);
  return fromUtc(date);
}

export function addMonths(ymd: Ymd, months: number): Ymd {
  const date = toUtc(ymd);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, last));
  return fromUtc(date);
}

/** Whole days from `from` to `to` (negative when `to` is in the past). */
export function daysBetween(from: Ymd, to: Ymd): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000);
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(ymd: Ymd): number {
  return toUtc(ymd).getUTCDay();
}

export function startOfWeek(ymd: Ymd): Ymd {
  return addDays(ymd, -weekday(ymd));
}

export function startOfMonth(ymd: Ymd): Ymd {
  return `${ymd.slice(0, 7)}-01`;
}

export function formatDate(ymd: Ymd | null | undefined, style: "short" | "medium" | "long" | "weekday" = "medium") {
  if (!ymd) return "";
  const date = toUtc(ymd);
  const options: Intl.DateTimeFormatOptions =
    style === "short"
      ? { month: "short", day: "numeric" }
      : style === "long"
        ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
        : style === "weekday"
          ? { weekday: "short", month: "short", day: "numeric" }
          : { month: "short", day: "numeric", year: "numeric" };
  return new Intl.DateTimeFormat("en-PH", { ...options, timeZone: "UTC" }).format(date);
}

export function monthLabel(ymd: Ymd) {
  return new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "UTC" }).format(toUtc(ymd));
}

/** "in 3 days", "Tomorrow", "2 days overdue" */
export function relativeDay(target: Ymd, today: Ymd): string {
  const diff = daysBetween(today, target);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1) return diff < 60 ? `in ${diff} days` : `in ${Math.round(diff / 30)} months`;
  return `${Math.abs(diff)} days overdue`;
}

export type Urgency = "overdue" | "urgent" | "soon" | "later";

export function urgency(target: Ymd, today: Ymd): Urgency {
  const diff = daysBetween(today, target);
  if (diff < 0) return "overdue";
  if (diff <= 3) return "urgent";
  if (diff <= 14) return "soon";
  return "later";
}

export function isYmd(value: unknown): value is Ymd {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toUtc(value).getTime());
}

export function formatTime(hhmm: string | null | undefined) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return "";
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function timeAgo(date: Date, now: Date = new Date()): string {
  const seconds = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric" }).format(date);
}
