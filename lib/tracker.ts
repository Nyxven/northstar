import "server-only";
import { z } from "zod";
import { aiReady, generateJson } from "@/lib/ai";
import { INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import { addDays, isYmd, todayIn } from "@/lib/dates";
import { db } from "@/lib/db";
import { admissionPeriods, type PeriodMilestone } from "@/lib/db/schema";
import { monitorReady, tavilySearch, type SearchResult } from "@/lib/monitor";
import { CLOSING_SOON_DAYS, periodStatus, SEED_PERIODS, type Period } from "@/lib/periods";

/**
 * Daily deadline tracker.
 *
 * For each school and scholarship in the catalog it searches that school's own
 * website for the current application period, asks the AI to pull out the
 * dates, and keeps a date only when the exact sentence stating it is found
 * word for word in the page. Periods that are open or closing soon are
 * checked every day; closed and all-year ones every few days, so the daily
 * cost stays fixed.
 */

type CatalogEntry = { key: string; name: string; exam?: string; domains: string[]; kind: "school" | "scholarship" };

function catalog(): CatalogEntry[] {
  return [
    ...INSTITUTIONS.map((i) => ({ key: i.id, name: i.name, exam: i.exam, domains: i.domains, kind: "school" as const })),
    ...SCHOLARSHIPS.map((s) => ({ key: s.id, name: s.name, domains: s.domains, kind: "scholarship" as const })),
  ];
}

function toPeriod(row: typeof admissionPeriods.$inferSelect): Period {
  return {
    key: row.sourceKey,
    cycle: row.cycle,
    opensOn: row.opensOn,
    closesOn: row.closesOn,
    milestones: row.milestones,
    rolling: row.rolling,
    sourceUrl: row.sourceUrl,
    sourceName: row.sourceName,
    verification: row.verification === "official" ? "official" : "unverified",
    note: row.note,
    confirmedAt: row.confirmedAt?.toISOString() ?? null,
    checkedAt: row.checkedAt.toISOString(),
  };
}

/**
 * Every tracked period, keyed by catalog id. Rows the tracker stored replace
 * the hand-checked seed; a row that only records a check (no dates found yet)
 * keeps the seed's dates but shows the newer check time.
 */
export async function getPeriods(): Promise<Map<string, Period>> {
  const periods = new Map<string, Period>(SEED_PERIODS.map((p) => [p.key, p]));
  const rows = await db().select().from(admissionPeriods).catch((error: unknown) => {
    console.error("Could not read application periods:", error);
    return [];
  });
  for (const row of rows) {
    const stored = toPeriod(row);
    const seed = periods.get(row.sourceKey);
    const hasDates = Boolean(stored.opensOn || stored.closesOn || stored.milestones.length || stored.rolling);
    if (hasDates || !seed) periods.set(row.sourceKey, stored);
    else periods.set(row.sourceKey, { ...seed, checkedAt: stored.checkedAt });
  }
  return periods;
}

/* ------------------------------------------------------------------ */
/* Running the tracker                                                 */
/* ------------------------------------------------------------------ */

export type TrackerStats = { checked: number; updated: number; failed: number; notes: string[] };

/** The academic year incoming freshmen are applying for now (applications for AY Y-Y+1 run through the year before). */
function targetStartYear(today: string) {
  const [year, month] = today.split("-").map(Number) as [number, number];
  return month >= 6 ? year + 1 : year;
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DATE_LINE = new RegExp(
  `\\b(${MONTHS.map((m) => m.slice(0, 3)).join("|")})[a-z]*\\.?\\s+\\d{1,2}|\\b\\d{1,2}\\s+(${MONTHS.map((m) => m.slice(0, 3)).join("|")})[a-z]*|\\b20\\d\\d-\\d\\d-\\d\\d\\b|\\b\\d{1,2}/\\d{1,2}/20\\d\\d\\b`,
  "i",
);

/** The parts of a page that mention dates, with a line of context either side, so the AI reads less. */
function dateExcerpt(text: string, limit: number) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const keep = new Set<number>();
  lines.forEach((line, i) => {
    if (DATE_LINE.test(line) && /20(2[5-9])/.test(line + (lines[i - 1] ?? "") + (lines[i + 1] ?? ""))) {
      keep.add(i - 1);
      keep.add(i);
      keep.add(i + 1);
    }
  });
  let out = "";
  for (const i of [...keep].sort((a, b) => a - b)) {
    const line = lines[i];
    if (!line) continue;
    if (out.length + line.length > limit) break;
    out += `${line}\n`;
  }
  return out;
}

const squash = (s: string) => s.toLowerCase().replace(/[\s|]+/g, " ").trim();

/** True when the quoted sentence is really in the page and really states this date. */
export function evidenceStates(evidence: string | null | undefined, date: string, sourceText: string) {
  if (!evidence || !isYmd(date)) return false;
  const quote = squash(evidence);
  if (quote.length < 8 || !squash(sourceText).includes(quote)) return false;
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const month = MONTHS[m - 1] as string;
  const text = evidence.toLowerCase();
  if (text.includes(date)) return true;
  const hasMonth = new RegExp(`\\b${month.slice(0, 3)}[a-z]*\\.?\\b`).test(text);
  const hasDay = new RegExp(`(^|[^0-9])0?${d}(st|nd|rd|th)?([^0-9]|$)`).test(text);
  const numeric = new RegExp(`\\b0?${m}/0?${d}/${y}\\b|\\b0?${d}/0?${m}/${y}\\b`).test(text);
  return (hasMonth && hasDay) || numeric;
}

const dated = z.object({ date: z.string(), evidence: z.string().max(400) }).nullable().optional();
const extractionSchema = z.object({
  found: z.boolean(),
  sourceIndex: z.number().int().min(0).max(10).nullable().optional(),
  cycle: z.string().max(80).nullable().optional(),
  rolling: z.boolean().optional().default(false),
  opensOn: dated,
  closesOn: dated,
  milestones: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(120),
        date: z.string(),
        kind: z.enum(["opens", "deadline", "exam", "results", "other"]),
        evidence: z.string().max(400),
      }),
    )
    .max(12)
    .optional()
    .default([]),
});

function systemPrompt(entry: CatalogEntry, today: string, startYear: number) {
  return [
    `You read excerpts from the official website of ${entry.name}${entry.exam ? ` (entrance exam: ${entry.exam})` : ""} in the Philippines.`,
    `Today is ${today}. Find the application period for incoming FIRST-YEAR college students for academic year ${startYear}-${startYear + 1} or later${entry.kind === "scholarship" ? " (for this scholarship programme)" : ""}.`,
    "Ignore graduate school, law, medicine, transferees, senior high school, and any older academic year.",
    "Only use dates written explicitly in the excerpts. Never guess, estimate or use memory.",
    "For every date, copy into evidence the exact sentence or table row from the excerpt that states it, word for word, including the date.",
    "opensOn: first day applications are accepted. closesOn: the last day to apply (use the latest extended deadline if one is stated).",
    "milestones: other key dates for applicants, such as payment deadlines, test dates, scholarship deadlines and results releases. Short plain labels, e.g. \"Last day to apply\", \"ACET\", \"Scholarship application deadline\".",
    "rolling: true only if the excerpt says applications are accepted all year or on a rolling basis with no fixed deadline.",
    "sourceIndex: the number of the excerpt the dates come from.",
    "If the excerpts do not state the period for that academic year, set found to false and leave the rest empty.",
    'Dates are YYYY-MM-DD. Return JSON: {"found":bool,"sourceIndex":n,"cycle":"AY YYYY-YYYY","rolling":bool,"opensOn":{"date","evidence"}|null,"closesOn":{"date","evidence"}|null,"milestones":[{"label","date","kind":"opens|deadline|exam|results|other","evidence"}]}',
  ].join("\n");
}

/** Today's slice: everything open, closing or unannounced daily; closed and all-year entries every third day. */
function pickToday(periods: Map<string, Period>, today: string, max: number) {
  const day = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
  const ranked = catalog().map((entry, index) => {
    const status = periodStatus(periods.get(entry.key), today);
    const due = status.state === "closed" || status.state === "rolling" ? (day + index) % 3 === 0 : true;
    const rank = status.state === "closing" ? 0 : status.state === "open" || status.state === "upcoming" ? 1 : status.state === "unknown" ? 2 : 3;
    return { entry, due, rank };
  });
  return ranked
    .filter((r) => r.due)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, max)
    .map((r) => r.entry);
}

async function checkOne(entry: CatalogEntry, current: Period | undefined, today: string): Promise<"updated" | "checked"> {
  const startYear = targetStartYear(today);
  const query = `${entry.exam ?? entry.name} ${entry.kind === "scholarship" ? "scholarship application deadline" : "first year college application deadline"} AY ${startYear}-${startYear + 1}`;
  const results: SearchResult[] = await tavilySearch(query, { domains: entry.domains, timeRange: "year", max: 4, rawContent: true });

  const sources = results
    .map((r) => ({ url: r.url, text: `${r.title}\n${r.rawContent ?? r.content}` }))
    .map((s) => ({ ...s, excerpt: dateExcerpt(s.text, 2600) }))
    .filter((s) => s.excerpt.length > 0);

  const markChecked = async () => {
    await db()
      .insert(admissionPeriods)
      .values({ sourceKey: entry.key, checkedAt: new Date() })
      .onConflictDoUpdate({ target: admissionPeriods.sourceKey, set: { checkedAt: new Date() } });
    return "checked" as const;
  };
  if (sources.length === 0 || !aiReady()) return markChecked();

  const prompt = sources.map((s, i) => `Excerpt ${i} (${s.url}):\n${s.excerpt}`).join("\n\n");
  const result = await generateJson(extractionSchema, {
    system: systemPrompt(entry, today, startYear),
    prompt,
    maxTokens: 900,
    temperature: 0,
    timeoutMs: 30_000,
  });
  if (!result.found) return markChecked();

  const source = sources[result.sourceIndex ?? 0] ?? sources[0];
  if (!source) return markChecked();
  const allText = sources.map((s) => s.text).join("\n");

  /* The cycle must be the one students are applying for now, never an older year. */
  const cycleYear = Number(result.cycle?.match(/20\d\d/)?.[0] ?? 0);
  if (cycleYear && cycleYear < startYear) return markChecked();

  const earliest = addDays(today, -400);
  const latest = addDays(today, 500);
  const ok = (d: { date: string; evidence: string } | null | undefined) =>
    Boolean(d && isYmd(d.date) && d.date >= earliest && d.date <= latest && evidenceStates(d.evidence, d.date, allText));

  const opensOn = ok(result.opensOn) ? (result.opensOn as { date: string; evidence: string }) : null;
  const closesOn = ok(result.closesOn) ? (result.closesOn as { date: string; evidence: string }) : null;
  const milestones: PeriodMilestone[] = result.milestones
    .filter((m) => ok(m))
    .map((m) => ({ label: m.label, date: m.date, kind: m.kind, evidence: m.evidence.trim() }));
  if (opensOn) milestones.push({ label: "Applications open", date: opensOn.date, kind: "opens", evidence: opensOn.evidence.trim() });
  if (closesOn) milestones.push({ label: "Last day to apply", date: closesOn.date, kind: "deadline", evidence: closesOn.evidence.trim() });

  const rolling = Boolean(result.rolling) && !closesOn;
  if (!opensOn && !closesOn && milestones.length === 0 && !rolling) return markChecked();

  /* Within one cycle, deadlines only move later (extensions); an older page must not undo an extension. */
  const sameCycle = current?.cycle && result.cycle && current.cycle.replace(/\s/g, "") === result.cycle.replace(/\s/g, "");
  let close = closesOn?.date ?? null;
  if (sameCycle && current?.closesOn && (!close || current.closesOn > close)) close = current.closesOn;
  const merged = new Map<string, PeriodMilestone>();
  for (const m of sameCycle ? (current?.milestones ?? []) : []) merged.set(`${m.kind}:${m.date}`, m);
  for (const m of milestones) {
    const key = `${m.kind}:${m.date}`;
    if (!merged.has(key) || m.kind === "deadline" || m.kind === "opens") merged.set(key, m);
  }
  /* Keep one "Applications open" / "Last day to apply" entry: the period's own dates. */
  const finalOpens = opensOn?.date ?? (sameCycle ? current?.opensOn : null) ?? null;
  const list = [...merged.values()]
    .filter((m) => !(m.kind === "opens" && m.label === "Applications open" && m.date !== finalOpens))
    .filter((m) => !(m.kind === "deadline" && m.label === "Last day to apply" && m.date !== close))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 12);

  const host = new URL(source.url).hostname.replace(/^www\./, "");
  const values = {
    cycle: result.cycle?.trim() || current?.cycle || null,
    opensOn: finalOpens,
    closesOn: close,
    milestones: list,
    rolling,
    sourceUrl: source.url,
    sourceName: host,
    verification: "official",
    note: null,
    confirmedAt: new Date(),
    checkedAt: new Date(),
  };
  await db()
    .insert(admissionPeriods)
    .values({ sourceKey: entry.key, ...values })
    .onConflictDoUpdate({ target: admissionPeriods.sourceKey, set: values });
  return "updated";
}

export function trackerReady() {
  return monitorReady();
}

export async function runDeadlineTracker(options: { max?: number; budgetMs?: number } = {}): Promise<TrackerStats> {
  const stats: TrackerStats = { checked: 0, updated: 0, failed: 0, notes: [] };
  if (!trackerReady()) {
    stats.notes.push("TAVILY_API_KEY is not configured, so application periods could not be checked.");
    return stats;
  }
  const today = todayIn("Asia/Manila");
  const periods = await getPeriods();
  const perRun = options.max ?? (Number(process.env.TRACKER_SOURCES_PER_RUN) || 12);
  const picked = pickToday(periods, today, Math.max(1, Math.min(22, perRun)));
  const stopAt = Date.now() + (options.budgetMs ?? 110_000);

  for (let i = 0; i < picked.length; i += 3) {
    if (Date.now() > stopAt) {
      stats.notes.push("Stopped early to stay within the time limit; the rest are checked next run.");
      break;
    }
    await Promise.all(
      picked.slice(i, i + 3).map(async (entry) => {
        try {
          const outcome = await checkOne(entry, periods.get(entry.key), today);
          stats.checked++;
          if (outcome === "updated") stats.updated++;
        } catch (error) {
          stats.failed++;
          stats.notes.push(`${entry.name}: ${error instanceof Error ? error.message : "check failed"}`);
        }
      }),
    );
  }
  stats.notes = stats.notes.slice(0, 15);
  return stats;
}

/** Periods closing within the "closing soon" window, soonest first. */
export function closingSoon(periods: Map<string, Period>, today: string) {
  return [...periods.values()]
    .map((p) => ({ period: p, status: periodStatus(p, today) }))
    .filter((x) => x.status.state === "closing")
    .sort((a, b) => (a.status.daysLeft ?? 99) - (b.status.daysLeft ?? 99))
    .filter((x) => (x.status.daysLeft ?? 99) <= CLOSING_SOON_DAYS);
}
