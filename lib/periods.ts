/**
 * Application periods: shared helpers for the deadline tracker.
 *
 * The daily tracker (lib/tracker.ts) keeps one current period per school or
 * scholarship in the catalog, read from official sources with the exact
 * sentence that states each date. This file holds what both the server and the
 * browser need: the period shape, matching a student's application to a
 * school, and working out whether a period is open, closing soon or closed.
 *
 * SEED_PERIODS is what was confirmed when the tracker was built, so the app
 * shows real dates before the first daily run. Anything the tracker stores in
 * the database replaces the seed for that school.
 */
import { INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import type { PeriodMilestone } from "@/lib/db/schema";

export type { PeriodMilestone };

export type Period = {
  key: string;
  cycle: string | null;
  opensOn: string | null;
  closesOn: string | null;
  milestones: PeriodMilestone[];
  rolling: boolean;
  sourceUrl: string | null;
  sourceName: string | null;
  verification: "official" | "unverified";
  note: string | null;
  /** ISO date-time the dates were last confirmed from a source. */
  confirmedAt: string | null;
  /** ISO date-time the tracker last looked. */
  checkedAt: string | null;
};

export type TrackedSource = { key: string; name: string; short: string; exam?: string; kind: "school" | "scholarship"; website: string };

export function trackedSources(): TrackedSource[] {
  return [
    ...INSTITUTIONS.map((i) => ({ key: i.id, name: i.name, short: i.short, exam: i.exam, kind: "school" as const, website: i.website })),
    ...SCHOLARSHIPS.map((s) => ({ key: s.id, name: s.name, short: s.name, kind: "scholarship" as const, website: s.website })),
  ];
}

/** Checked by hand on this date while building the tracker. */
const SEEDED_ON = "2026-11-24T00:00:00.000Z";

export const SEED_PERIODS: Period[] = [
  {
    key: "up",
    cycle: "AY 2027-2028",
    opensOn: "2026-03-03",
    closesOn: "2026-09-21",
    milestones: [
      { kind: "opens", date: "2026-03-03", label: "UPCAT 2027 applications opened", evidence: "3 March 2026 - UPCAT 2027 APPLICATION" },
      { kind: "exam", date: "2026-08-01", label: "UPCAT (1 to 2 August)", evidence: "Take the UP College Admission Test (UPCAT) scheduled on 01-02 August 2026." },
      {
        kind: "deadline",
        date: "2026-09-21",
        label: "Last day to submit requirements (extended)",
        evidence: "The deadline for submission of requirements for UPCAT 2027 is extended again to 21 September 2026.",
      },
    ],
    rolling: false,
    sourceUrl: "https://upcat2027online.up.edu.ph/",
    sourceName: "upcat2027online.up.edu.ph",
    verification: "official",
    note: "UPCAT 2027 results will be released within the first half of 2027.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "ust",
    cycle: "AY 2027-2028",
    opensOn: "2026-08-08",
    closesOn: "2027-01-08",
    milestones: [
      { kind: "opens", date: "2026-08-08", label: "College applications opened", evidence: "College: August 8, 2026 to January 8, 2027" },
      { kind: "deadline", date: "2026-11-27", label: "Payment deadline for the 6 December USTET", evidence: "December 6, 2026 | College, College with LEAPMed, JHS, and EHS | November 27, 2026" },
      { kind: "exam", date: "2026-12-06", label: "USTET sitting", evidence: "December 6, 2026 | College, College with LEAPMed, JHS, and EHS | November 27, 2026" },
      { kind: "deadline", date: "2027-01-08", label: "Last day to apply and pay for the last USTET", evidence: "College: August 8, 2026 to January 8, 2027" },
      { kind: "exam", date: "2027-01-24", label: "Last USTET sitting", evidence: "January 24, 2027 | College, JHS, and EHS | January 8, 2027" },
    ],
    rolling: false,
    sourceUrl: "https://ustet.ust.edu.ph/",
    sourceName: "ustet.ust.edu.ph",
    verification: "official",
    note: "Results are announced in the second quarter of 2027. Provincial testing centres depend on available slots.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "admu",
    cycle: "AY 2027-2028",
    opensOn: null,
    closesOn: "2026-12-12",
    milestones: [
      {
        kind: "deadline",
        date: "2026-12-12",
        label: "Last day to complete the application (ACET route)",
        evidence: "Deadline of Completion for First-Year College Admission Application, ACET Route: 12 December 2026",
      },
      { kind: "deadline", date: "2026-12-19", label: "Scholarship and financial aid application deadline", evidence: null },
      { kind: "exam", date: "2027-01-16", label: "ACET (Metro Manila)", evidence: null },
    ],
    rolling: false,
    sourceUrl: "https://www.ateneo.edu/college/admissions/calendar",
    sourceName: "ateneo.edu (search excerpt)",
    verification: "unverified",
    note: "Ateneo's calendar blocks automated reading, so these dates come from search excerpts of it. Confirm them on the calendar.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "dlsu",
    cycle: "AY 2027-2028",
    opensOn: "2026-07-15",
    closesOn: "2026-09-30",
    milestones: [
      { kind: "opens", date: "2026-07-15", label: "DCAT applications opened", evidence: "Application period: July 15 – September 30, 2026" },
      { kind: "deadline", date: "2026-09-30", label: "Last day to apply", evidence: "Application period: July 15 – September 30, 2026" },
      { kind: "exam", date: "2026-12-11", label: "Last online DCAT date", evidence: null },
    ],
    rolling: false,
    sourceUrl: "https://www.dlsu.edu.ph/admission/admissions-undergraduate-first-year-college-application/",
    sourceName: "dlsu.edu.ph (search excerpt)",
    verification: "unverified",
    note: "DLSU's site blocks automated reading, so these dates come from search excerpts of its admissions pages.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "dost-sei",
    cycle: "2027 scholarships (AY 2027-2028)",
    opensOn: "2026-08-17",
    closesOn: "2026-09-17",
    milestones: [
      { kind: "opens", date: "2026-08-17", label: "Online applications opened", evidence: null },
      { kind: "deadline", date: "2026-09-17", label: "Last day to apply", evidence: null },
      { kind: "exam", date: "2026-11-14", label: "Scholarship exam (14 to 15 November)", evidence: null },
    ],
    rolling: false,
    sourceUrl: "https://www.sei.dost.gov.ph/",
    sourceName: "news reports",
    verification: "unverified",
    note: "Reported by news sites; DOST-SEI's own pages could not be read automatically. Qualifiers are expected around March 2027.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "pup",
    cycle: null,
    opensOn: null,
    closesOn: null,
    milestones: [],
    rolling: false,
    sourceUrl: "https://www.pup.edu.ph/iApply/pupcet",
    sourceName: "pup.edu.ph",
    verification: "official",
    note: "PUP hasn't posted the AY 2027-2028 PUPCET schedule yet; its iApply page still shows the AY 2026-2027 cycle as closed.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
  {
    key: "mapua",
    cycle: "AY 2027-2028",
    opensOn: null,
    closesOn: null,
    milestones: [],
    rolling: true,
    sourceUrl: "https://www.mapua.edu.ph/admissions",
    sourceName: "mapua.edu.ph",
    verification: "official",
    note: "Mapúa says enrollment for SY 2027-2028 is open through its Applicant Portal, and the MPASS placement test can be taken online any time. No single deadline is published.",
    confirmedAt: SEEDED_ON,
    checkedAt: SEEDED_ON,
  },
];

/* ------------------------------------------------------------------ */
/* Matching an application to a school                                 */
/* ------------------------------------------------------------------ */

/** Names, abbreviations and exam names that identify each catalog entry. */
const ALIASES: Record<string, string[]> = {
  up: ["up", "upcat", "university of the philippines", "up diliman", "up manila", "up los banos", "up visayas", "up cebu", "up baguio", "up mindanao"],
  admu: ["ateneo de manila", "ateneo", "admu", "acet"],
  dlsu: ["de la salle university", "dlsu", "dcat"],
  ust: ["university of santo tomas", "santo tomas", "ust", "ustet"],
  pup: ["polytechnic university of the philippines", "pup", "pupcet"],
  mapua: ["mapua", "mucet", "mpass"],
  tup: ["technological university of the philippines", "tup"],
  plm: ["pamantasan ng lungsod ng maynila", "plm", "plmat"],
  feu: ["far eastern university", "feu", "feucat"],
  ue: ["university of the east", "ue", "uecat"],
  adamson: ["adamson", "adu", "aducet"],
  msu: ["mindanao state university", "msu", "sase", "msu sase"],
  usc: ["university of san carlos", "usc"],
  slu: ["saint louis university", "slu", "slu cee"],
  "dost-sei": ["dost sei", "dost", "science education institute"],
  ched: ["ched", "commission on higher education"],
  unifast: ["unifast", "tertiary education subsidy", "free higher education"],
  "sm-foundation": ["sm foundation", "sm scholarship"],
  gsis: ["gsis"],
  owwa: ["owwa"],
};

function normalise(text: string) {
  return ` ${text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

/**
 * Finds the catalog entry an application is about, from its institution,
 * program and organisation. Longer names win over short abbreviations, and
 * abbreviations only count as whole words ("ue" never matches "queen").
 */
export function matchSource(app: { institution: string; program?: string | null; organization?: string | null; category?: string }): string | null {
  const haystack = normalise([app.institution, app.program, app.organization].filter(Boolean).join(" "));
  let best: { key: string; length: number } | null = null;
  for (const [key, aliases] of Object.entries(ALIASES)) {
    for (const alias of aliases) {
      const needle = normalise(alias);
      if (!haystack.includes(needle)) continue;
      const length = needle.length;
      if (!best || length > best.length) best = { key, length };
    }
  }
  /* "De La Salle-College of Saint Benilde" and the like are different schools. */
  if (best?.key === "dlsu" && /benilde|zobel|lipa|dasmarinas|araneta|health sciences/.test(haystack)) return null;
  return best?.key ?? null;
}

/* ------------------------------------------------------------------ */
/* Where a period stands today                                         */
/* ------------------------------------------------------------------ */

export type PeriodState = "open" | "closing" | "upcoming" | "closed" | "rolling" | "unknown";

export type PeriodStatus = {
  state: PeriodState;
  /** Days until the period closes, when it is open. */
  daysLeft: number | null;
  /** The next date in the cycle that has not passed yet. */
  next: PeriodMilestone | null;
};

/** A period closing within this many days counts as closing soon. */
export const CLOSING_SOON_DAYS = 21;

function dayDiff(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function sortedMilestones(period: Pick<Period, "milestones">) {
  return [...period.milestones].sort((a, b) => a.date.localeCompare(b.date));
}

export function periodStatus(period: Period | null | undefined, today: string): PeriodStatus {
  if (!period) return { state: "unknown", daysLeft: null, next: null };
  const next = sortedMilestones(period).find((m) => m.date >= today) ?? null;
  if (period.rolling) return { state: "rolling", daysLeft: null, next };
  if (period.opensOn && period.opensOn > today) return { state: "upcoming", daysLeft: null, next };
  if (period.closesOn) {
    const left = dayDiff(today, period.closesOn);
    if (left < 0) return { state: "closed", daysLeft: null, next };
    return { state: left <= CLOSING_SOON_DAYS ? "closing" : "open", daysLeft: left, next };
  }
  if (next) return { state: "open", daysLeft: null, next };
  return { state: period.milestones.length ? "closed" : "unknown", daysLeft: null, next: null };
}

const AID = /scholar|financial|grant|\baid\b/i;

/**
 * The dates in a period that apply to one kind of entry. At a school, a
 * scholarship entry only cares about the scholarship or financial-aid
 * deadlines, and an application entry about everything else. A scholarship
 * provider's own dates always apply.
 */
export function relevantMilestones(period: Pick<Period, "milestones"> | null | undefined, category: string, sourceKind: "school" | "scholarship") {
  if (!period) return [];
  return sortedMilestones(period).filter((m) => {
    if (m.kind !== "deadline" || sourceKind === "scholarship") return true;
    return category === "scholarship" ? AID.test(m.label) : !AID.test(m.label);
  });
}

/**
 * The tracked deadline that matters for one application: the scholarship or
 * financial-aid deadline for scholarship entries when the school lists one,
 * otherwise the last day to apply.
 */
export function relevantDeadline(period: Period | null | undefined, category: string): { date: string; label: string } | null {
  if (!period) return null;
  if (category === "scholarship") {
    const aid = sortedMilestones(period).find((m) => m.kind === "deadline" && AID.test(m.label));
    if (aid) return { date: aid.date, label: aid.label };
  }
  if (period.closesOn) {
    const named = period.milestones.find((m) => m.kind === "deadline" && m.date === period.closesOn);
    return { date: period.closesOn, label: named?.label ?? "Last day to apply" };
  }
  return null;
}

/** The next exam date in a period that has not passed yet. */
export function nextExam(period: Period | null | undefined, today: string) {
  if (!period) return null;
  return sortedMilestones(period).find((m) => m.kind === "exam" && m.date >= today) ?? null;
}

export const STATE_LABEL: Record<PeriodState, string> = {
  open: "Open",
  closing: "Closing soon",
  upcoming: "Opens soon",
  closed: "Closed",
  rolling: "Open all year",
  unknown: "Not announced yet",
};
