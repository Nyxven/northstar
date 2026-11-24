import "server-only";
import { createHash } from "node:crypto";
import { eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { aiReady, generateJson } from "@/lib/ai";
import { INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import { isYmd, todayIn } from "@/lib/dates";
import { db } from "@/lib/db";
import { announcements, monitorRuns, type MonitorStats } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { looksLikeAnnouncement } from "@/lib/monitor-filter";
import { timeoutSignal } from "@/lib/utils";

/**
 * Admissions and scholarship updates monitor.
 *
 * Pipeline, run once a day by Vercel Cron (and on demand, rate limited):
 *  1. Discover: search each official source's own domain with the Tavily
 *     search API, rotating through sources so each day costs a fixed number
 *     of searches. A couple of broader searches catch news from elsewhere.
 *  2. Deduplicate by normalised URL; items already stored only get their
 *     "last verified" time refreshed.
 *  3. Extract: an LLM turns each new page excerpt into structured fields.
 *     It is told never to guess; a deadline is only kept when the exact
 *     sentence stating it is found verbatim in the source text.
 *  4. Classify trust: pages on an institution's or government's own domain
 *     are "official"; everything else (news, reposts, indexed social posts)
 *     is "unverified" and labelled that way in the app.
 *
 * Facebook is never fetched directly: it requires login for most content and
 * its terms forbid automated collection. Public posts can still surface
 * through search-engine results, and are then labelled as social, unverified.
 */

type Source = {
  key: string;
  name: string;
  category: "admissions" | "cet" | "scholarship";
  domains: string[];
  query: string;
};

type Candidate = {
  url: string;
  title: string;
  content: string;
  publishedDate: string | null;
  source: Source | null;
  social?: SocialSource;
};

/**
 * Public social groups and pages the student asked to follow. Facebook is never
 * fetched directly; posts are found only when a search engine has indexed
 * them, so some posts may appear late or not at all. They are always labelled
 * as social and unverified.
 */
export type SocialSource = { key: string; name: string; url: string; match: RegExp; queries: string[] };

export const SOCIAL_SOURCES: SocialSource[] = [
  {
    key: "kolehiyo-updates",
    name: "KOLEHIYO UPDATES (Facebook group)",
    url: "https://www.facebook.com/groups/kolehiyoupdates2025",
    match: /facebook\.com\/groups\/(kolehiyoupdates2025|900980571851683)(\/|$)/i,
    queries: ["KOLEHIYO UPDATES College Admission Preparation", "KOLEHIYO UPDATES college application entrance exam scholarship"],
  },
];

export function socialSourceFor(url: string) {
  return SOCIAL_SOURCES.find((s) => s.match.test(url)) ?? null;
}

const OFFICIAL_SUFFIXES = [".gov.ph"];

function allSources(): Source[] {
  return [
    ...INSTITUTIONS.map((i) => ({
      key: i.id,
      name: i.name,
      category: (i.exam ? "cet" : "admissions") as Source["category"],
      domains: i.domains,
      query: `${i.query} 2027`,
    })),
    ...SCHOLARSHIPS.map((s) => ({ key: s.id, name: s.name, category: "scholarship" as const, domains: s.domains, query: `${s.query} 2027` })),
  ];
}

export function normaliseUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";
    for (const param of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|ref$|source$)/i.test(param)) url.searchParams.delete(param);
    }
    url.hostname = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function hostMatches(host: string, domains: string[]) {
  return domains.some((d) => host === d || host.endsWith(`.${d}`));
}

export function classifySource(url: string): { type: "official" | "social" | "news"; institutionDomain: Source | null } {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const owner = allSources().find((s) => hostMatches(host, s.domains)) ?? null;
  if (owner || OFFICIAL_SUFFIXES.some((s) => host.endsWith(s)) || host.endsWith(".edu.ph")) return { type: "official", institutionDomain: owner };
  if (/(^|\.)(facebook|fb|instagram|x|twitter|tiktok)\.com$/.test(host)) return { type: "social", institutionDomain: null };
  return { type: "news", institutionDomain: null };
}

/** Pages that are clearly not announcements (indexes, login pages, files). */
function looksLikeNoise(c: Candidate) {
  const t = c.title.toLowerCase();
  return (
    c.content.trim().length < 80 ||
    /\b(login|log in|sign in|page not found|404|privacy policy|terms of use|cookie)\b/.test(t) ||
    /\.(jpg|png|zip|docx?)$/i.test(c.url)
  );
}

export type SearchOptions = {
  domains?: string[];
  topic?: "general" | "news";
  days?: number;
  max?: number;
  /** For general searches: how far back to look (default a month). */
  timeRange?: "day" | "week" | "month" | "year";
  /** Also return each page's full text (no extra cost on basic searches). */
  rawContent?: boolean;
};

export type SearchResult = { url: string; title: string; content: string; rawContent: string | null; publishedDate: string | null };

export async function tavilySearch(query: string, options: SearchOptions) {
  const key = env().TAVILY_API_KEY;
  if (!key) throw new Error("TAVILY_API_KEY is not set");
  const timeout = timeoutSignal(15_000);
  try {
    return await tavilyRequest(key, query, options, timeout.signal);
  } finally {
    timeout.clear();
  }
}

async function tavilyRequest(key: string, query: string, options: SearchOptions, signal: AbortSignal): Promise<SearchResult[]> {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      topic: options.topic ?? "general",
      ...(options.topic === "news" ? { days: options.days ?? 14 } : { time_range: options.timeRange ?? "month" }),
      max_results: options.max ?? 5,
      include_domains: options.domains,
      include_raw_content: options.rawContent ? "text" : false,
    }),
    signal,
  });
  if (!response.ok) throw new Error(`Tavily returned ${response.status}`);
  const data = (await response.json()) as {
    results?: { url?: string; title?: string; content?: string; raw_content?: string | null; published_date?: string }[];
  };
  return (data.results ?? []).flatMap((r) =>
    r.url && r.title
      ? [{ url: r.url, title: r.title.trim(), content: (r.content ?? "").trim(), rawContent: r.raw_content?.trim() || null, publishedDate: r.published_date ?? null }]
      : [],
  );
}

const extractionSchema = z.object({
  relevant: z.boolean(),
  title: z.string().trim().max(200).optional().default(""),
  institution: z.string().trim().max(160).optional().default(""),
  category: z.enum(["admissions", "cet", "scholarship", "other"]).optional().default("other"),
  summary: z.string().trim().max(600).optional().default(""),
  eligibility: z.string().trim().max(500).nullable().optional(),
  announcedOn: z.string().nullable().optional(),
  deadline: z.string().nullable().optional(),
  deadlineEvidence: z.string().trim().max(400).nullable().optional(),
});

const EXTRACT_SYSTEM = [
  "You read excerpts of web pages and extract Philippine college admissions, entrance exam (CET) and scholarship announcements for senior high school students.",
  "Set relevant=false for anything that is not a current announcement useful to an incoming college freshman in the Philippines: graduate programs, foreign exams, job posts, unrelated news, or pages without a concrete announcement.",
  "Write a neutral two-sentence summary using only facts present in the excerpt.",
  "Dates: only fill announcedOn or deadline (format YYYY-MM-DD) if the excerpt states that exact date explicitly. If you fill deadline, copy into deadlineEvidence the exact sentence from the excerpt that states it, word for word. If unsure, use null. Never infer, estimate or reuse dates from memory.",
  "eligibility: who can apply, only if stated; otherwise null.",
  "Never include the names of private individuals (for example the person who posted) in the title or summary.",
  'Return JSON with keys: relevant, title, institution, category ("admissions"|"cet"|"scholarship"|"other"), summary, eligibility, announcedOn, deadline, deadlineEvidence.',
].join("\n");

function evidenceHolds(evidence: string | null | undefined, sourceText: string) {
  if (!evidence) return false;
  const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const needle = squash(evidence);
  return needle.length >= 12 && squash(sourceText).includes(needle) && /\d/.test(needle);
}

function keywordCategory(text: string): "admissions" | "cet" | "scholarship" | "other" {
  const t = text.toLowerCase();
  if (/scholar|grant|financial (aid|assistance)|stipend|tes\b|dost-sei|unifast/.test(t)) return "scholarship";
  if (/\b(cat|cet|exam|test|upcat|acet|dcat|ustet|pupcet|plmat|sase)\b/.test(t)) return "cet";
  if (/admission|applicant|application|freshm|enrol/.test(t)) return "admissions";
  return "other";
}

function isPhilippineRelevant(c: Candidate, type: string) {
  if (type === "official") return true;
  const t = `${c.title} ${c.content}`.toLowerCase();
  return /philippin|pilipin|\bph\b|manila|luzon|visayas|mindanao|ched|dost|deped|\bup\b|ateneo|la salle|ust\b|pup\b/.test(t);
}

/** Picks today's slice of sources, so every source is checked every few days at a fixed daily cost. */
function rotation(perRun: number, now: Date) {
  const sources = allSources();
  const day = Math.floor(now.getTime() / 86_400_000);
  const start = (day * perRun) % sources.length;
  return Array.from({ length: Math.min(perRun, sources.length) }, (_, i) => sources[(start + i) % sources.length] as Source);
}

export function monitorReady() {
  return Boolean(env().TAVILY_API_KEY);
}

export async function runMonitor(trigger: "cron" | "manual"): Promise<MonitorStats> {
  const stats: MonitorStats = { sourcesChecked: 0, sourcesFailed: 0, candidates: 0, added: 0, refreshed: 0, skipped: 0, notes: [] };
  const run = await db().insert(monitorRuns).values({ trigger }).returning({ id: monitorRuns.id });
  const runId = run[0]?.id as string;
  const deadlineAt = Date.now() + 50_000;

  try {
    if (!monitorReady()) {
      stats.notes.push("TAVILY_API_KEY is not configured, so no sources could be searched.");
      return stats;
    }
    const perRun = Math.max(2, Math.min(20, Number(process.env.MONITOR_SOURCES_PER_RUN) || 8));
    const now = new Date();
    const candidates: Candidate[] = [];

    const searches: (() => Promise<void>)[] = rotation(perRun, now).map((source) => async () => {
      try {
        const results = await tavilySearch(source.query, { domains: source.domains, max: 4 });
        results.forEach((r) => candidates.push({ ...r, source }));
        stats.sourcesChecked++;
      } catch (error) {
        stats.sourcesFailed++;
        stats.notes.push(`${source.name}: ${error instanceof Error ? error.message : "search failed"}`);
      }
    });
    /* Broader discovery beyond the catalogue (news and indexed public posts). */
    for (const query of ["Philippines college entrance exam application 2027 announcement", "Philippines college scholarship application 2027 open"]) {
      searches.push(async () => {
        try {
          const results = await tavilySearch(query, { topic: "news", days: 14, max: 6 });
          results.forEach((r) => candidates.push({ ...r, source: null }));
          stats.sourcesChecked++;
        } catch (error) {
          stats.sourcesFailed++;
          stats.notes.push(`Discovery search: ${error instanceof Error ? error.message : "failed"}`);
        }
      });
    }
    /* Followed social groups, every day: posts indexed in the past week. */
    for (const social of SOCIAL_SOURCES) {
      for (const query of social.queries) {
        searches.push(async () => {
          try {
            const results = await tavilySearch(query, { domains: ["facebook.com"], timeRange: "week", max: 10 });
            results.filter((r) => social.match.test(r.url)).forEach((r) => candidates.push({ ...r, source: null, social }));
            stats.sourcesChecked++;
          } catch (error) {
            stats.sourcesFailed++;
            stats.notes.push(`${social.name}: ${error instanceof Error ? error.message : "search failed"}`);
          }
        });
      }
    }
    for (let i = 0; i < searches.length; i += 4) await Promise.all(searches.slice(i, i + 4).map((s) => s()));

    /* Deduplicate within this run and against stored announcements. */
    const byHash = new Map<string, Candidate & { normalised: string }>();
    for (const c of candidates) {
      const normalised = normaliseUrl(c.url);
      if (!normalised || (looksLikeNoise(c) && !(c.social && c.content.trim().length >= 30))) {
        stats.skipped++;
        continue;
      }
      const hash = createHash("sha256").update(normalised).digest("hex");
      if (!byHash.has(hash)) byHash.set(hash, { ...c, normalised });
    }
    stats.candidates = byHash.size;
    if (byHash.size === 0) return stats;

    const existing = await db()
      .select({ urlHash: announcements.urlHash })
      .from(announcements)
      .where(inArray(announcements.urlHash, [...byHash.keys()]));
    const known = new Set(existing.map((e) => e.urlHash));
    if (known.size > 0) {
      await db().update(announcements).set({ lastVerifiedAt: new Date() }).where(inArray(announcements.urlHash, [...known]));
      stats.refreshed = known.size;
    }

    const fresh = [...byHash.entries()].filter(([hash]) => !known.has(hash)).slice(0, 18);
    const useAi = aiReady();
    if (!useAi) stats.notes.push("AI is not configured: summaries are the search excerpts and no dates are extracted.");
    const today = todayIn("Asia/Manila");
    let aiFailures = 0;

    for (let i = 0; i < fresh.length; i += 3) {
      if (Date.now() > deadlineAt) {
        stats.notes.push("Stopped early to stay within the time limit; remaining items will be picked up next run.");
        break;
      }
      await Promise.all(
        fresh.slice(i, i + 3).map(async ([hash, c]) => {
          try {
            const { type, institutionDomain } = classifySource(c.normalised);
            if (!c.social && !isPhilippineRelevant(c, type)) {
              stats.skipped++;
              return;
            }
            const owner = institutionDomain ?? c.source;
            const social = c.social ?? socialSourceFor(c.normalised);
            let row: typeof announcements.$inferInsert = {
              urlHash: hash,
              title: c.title.slice(0, 200),
              institution: owner?.name ?? (social ? social.name : new URL(c.normalised).hostname.replace(/^www\./, "")),
              category: owner?.category ?? keywordCategory(`${c.title} ${c.content}`),
              summary: c.content.replace(/\s+/g, " ").slice(0, 400),
              sourceUrl: c.normalised,
              sourceName: social ? social.name : new URL(c.normalised).hostname.replace(/^www\./, ""),
              sourceType: type,
              announcedOn: c.publishedDate && !Number.isNaN(Date.parse(c.publishedDate)) ? todayIn("Asia/Manila", new Date(c.publishedDate)) : null,
              verification: type === "official" ? "official" : "unverified",
            };

            /* If the AI is busy or fails, keep the item with its search excerpt and no extracted dates. */
            const extracted = useAi
              ? await generateJson(extractionSchema, {
                  system: EXTRACT_SYSTEM,
                  prompt: `URL: ${c.normalised}\nTitle: ${c.title}\n${owner ? `Known source: ${owner.name}\n` : ""}${
                    social
                      ? `This is a post in the public Facebook group "${social.name}". Mark it relevant only if it announces or reports a concrete admissions, entrance exam or scholarship update, not a member's personal question. Use the school or agency it is about as the institution.\n`
                      : ""
                  }Excerpt:\n${c.content.slice(0, 3500)}`,
                  maxTokens: 700,
                  temperature: 0.1,
                  timeoutMs: 25_000,
                }).catch((error: unknown) => {
                  aiFailures++;
                  console.error("Update extraction failed, keeping excerpt:", error instanceof Error ? error.message : error);
                  return null;
                })
              : null;

            if (extracted) {
              if (!extracted.relevant) {
                stats.skipped++;
                return;
              }
              const deadlineOk = isYmd(extracted.deadline) && evidenceHolds(extracted.deadlineEvidence, `${c.title} ${c.content}`) && (extracted.deadline as string) >= "2025-01-01";
              row = {
                ...row,
                title: extracted.title || row.title,
                institution: owner?.name ?? (extracted.institution || row.institution),
                category: extracted.category === "other" ? row.category : extracted.category,
                summary: extracted.summary || row.summary,
                eligibility: extracted.eligibility || null,
                announcedOn: row.announcedOn ?? (isYmd(extracted.announcedOn) && (extracted.announcedOn as string) <= today ? extracted.announcedOn : null),
                deadline: deadlineOk ? extracted.deadline : null,
                deadlineEvidence: deadlineOk ? extracted.deadlineEvidence : null,
              };
            } else if (!looksLikeAnnouncement(c)) {
              /* Without the AI's relevance check, only keep pages that read like an admissions or scholarship announcement. */
              stats.skipped++;
              return;
            }

            const inserted = await db().insert(announcements).values(row).onConflictDoNothing({ target: announcements.urlHash }).returning({ id: announcements.id });
            if (inserted[0]) stats.added++;
          } catch (error) {
            stats.skipped++;
            stats.notes.push(`Could not process ${c.normalised.slice(0, 80)}: ${error instanceof Error ? error.message : "error"}`);
          }
        }),
      );
    }
    if (aiFailures > 0) {
      stats.notes.push(`AI summaries were unavailable for ${aiFailures} item(s); they were saved with the search excerpt and no extracted dates.`);
    }
    return stats;
  } catch (error) {
    await db()
      .update(monitorRuns)
      .set({ finishedAt: new Date(), stats, error: error instanceof Error ? error.message : String(error) })
      .where(eq(monitorRuns.id, runId));
    throw error;
  } finally {
    stats.notes = stats.notes.slice(0, 20);
    await db()
      .update(monitorRuns)
      .set({ finishedAt: new Date(), stats })
      .where(sql`${monitorRuns.id} = ${runId} and ${monitorRuns.error} is null`);
  }
}

export async function lastMonitorRun() {
  const rows = await db().select().from(monitorRuns).orderBy(sql`${monitorRuns.startedAt} desc`).limit(1);
  return rows[0] ?? null;
}
