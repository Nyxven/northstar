import { UPCAT_SUBJECTS } from "./review-upcat";

/**
 * Review tracker coverage: what to review for an exam, organised like the
 * owner's Google Sheets (subject, section, topic), each topic with the source
 * to learn it from. Shared by the server and the browser; progress lives in
 * the review_progress table.
 */

export type ReviewSource = {
  url: string;
  title: string;
  /** Channel or website, shown so the student can judge the source. */
  publisher: string;
  kind: "video" | "article" | "practice";
};
export type PracticeKind = "figure" | "odd" | "matrix" | "number" | "letter";
export type ReviewTopic = { key: string; name: string; sources: ReviewSource[]; practice?: PracticeKind };
export type ReviewSection = { key: string; name: string; topics: ReviewTopic[] };
export type ReviewSubject = { key: string; name: string; color: string; sections: ReviewSection[] };
export type ReviewTrack = {
  key: string;
  name: string;
  short: string;
  description: string;
  basis: string;
  subjects: ReviewSubject[];
};

export const REVIEW_STATUSES = [
  { value: "not_started", label: "Haven't started", tone: "neutral" },
  { value: "in_progress", label: "In progress", tone: "blue" },
  { value: "review", label: "Needs review", tone: "amber" },
  { value: "finished", label: "Finished", tone: "green" },
] as const;
export const REVIEW_STATUS_VALUES = ["not_started", "in_progress", "review", "finished"] as const;
export type ReviewStatus = (typeof REVIEW_STATUS_VALUES)[number];
export const STATUS_LABEL: Record<ReviewStatus, string> = Object.fromEntries(REVIEW_STATUSES.map((s) => [s.value, s.label])) as Record<ReviewStatus, string>;

/* Sources below were opened and checked on 2026-12-04. */
const PAT = "PracticeAptitudeTests";
const SRC = {
  lse: { url: "https://info.lse.ac.uk/current-students/careers/information-and-resources/interview-assessment-centre-psychometric/abstract-reasoning-tests.aspx", title: "Abstract reasoning tests", publisher: "LSE Careers", kind: "article" },
  thomas: { url: "https://www.thomas.co/resources/type/hr-blog/a-guide-to-abstract-reasoning-tests", title: "A Guide to Abstract Reasoning Tests", publisher: "Thomas International", kind: "article" },
  method: { url: "https://www.practiceaptitudetests.com/resources/improve-abstract-reasoning-guide/", title: "How to Do Abstract Reasoning Tests: Tips", publisher: PAT, kind: "article" },
  video: { url: "https://www.youtube.com/watch?v=C-51Tp6HChU", title: "IQ, Aptitude and Diagrammatic Reasoning Tests", publisher: "CareerVidz (recommended by LSE Careers)", kind: "video" },
  types: { url: "https://www.practiceaptitudetests.com/resources/abstract-reasoning-question-types/", title: "Abstract Reasoning Question Types Explained", publisher: PAT, kind: "article" },
  nonVerbal: { url: "https://www.practiceaptitudetests.com/resources/non-verbal-reasoning-question-types-explained/", title: "Non-Verbal Reasoning Question Types Explained", publisher: PAT, kind: "article" },
  examples: { url: "https://www.practiceaptitudetests.com/resources/abstract-reasoning-examples/", title: "Abstract Reasoning Examples", publisher: PAT, kind: "article" },
  jobcannon: { url: "https://jobcannon.io/blog/abstract-reasoning-questions-examples", title: "Abstract Reasoning Questions and Examples", publisher: "JobCannon", kind: "article" },
  series: { url: "https://blog.assessment-training.com/aptitude-tests/figure-series-questions", title: "Figure Series Questions: How to Find the Next Shape in a Sequence", publisher: "Assessment-Training", kind: "article" },
  raven: { url: "https://en.wikipedia.org/wiki/Raven%27s_Progressive_Matrices", title: "Raven's Progressive Matrices", publisher: "Wikipedia", kind: "article" },
  numbers: { url: "https://practiceaptitudetests.com/resources/numerical-reasoning-test-practice-number-series", title: "What Is a Number Sequence?", publisher: PAT, kind: "article" },
  letters: { url: "https://www.hitbullseye.com/Alphabet-Series.php", title: "Tips and Tricks to Solve Alphabet Series Questions", publisher: "Hitbullseye", kind: "article" },
  freeTest: { url: "https://www.jobtestprep.co.uk/free-abstract-reasoning-test", title: "Free Abstract Reasoning Practice Test", publisher: "JobTestPrep", kind: "practice" },
  patTest: { url: "https://practiceaptitudetests.com/resources/how-to-ace-an-abstract-reasoning-test", title: "Abstract Reasoning Test: Free Practice Questions", publisher: PAT, kind: "practice" },
} satisfies Record<string, ReviewSource>;

const ABSTRACT_SUBJECTS: ReviewSubject[] = [
  {
    key: "abstract",
    name: "Abstract Reasoning",
    color: "teal",
    sections: [
      {
        key: "getting-started",
        name: "Getting started",
        topics: [
          { key: "what-it-measures", name: "What abstract reasoning tests measure", sources: [SRC.lse, SRC.thomas] },
          { key: "method", name: "A method: check the rules in a fixed order", sources: [SRC.method] },
          { key: "video-walkthrough", name: "Video walkthrough of diagrammatic questions", sources: [SRC.video] },
        ],
      },
      {
        key: "figures",
        name: "Figure patterns",
        topics: [
          { key: "common-rules", name: "Common rules: rotation, reflection, counting, shading, position", sources: [SRC.nonVerbal, SRC.jobcannon] },
          { key: "figure-series", name: "Figure series (what comes next)", sources: [SRC.series, SRC.types], practice: "figure" },
          { key: "matrices", name: "Matrices (complete the grid)", sources: [SRC.raven, SRC.examples], practice: "matrix" },
          { key: "odd-one-out", name: "Odd one out", sources: [SRC.types, SRC.jobcannon], practice: "odd" },
          { key: "analogies", name: "Figure analogies (A is to B as C is to ?)", sources: [SRC.types] },
          { key: "sets", name: "Sets (which group does it belong to)", sources: [SRC.types, SRC.nonVerbal] },
        ],
      },
      {
        key: "series",
        name: "Number and letter series",
        topics: [
          { key: "number-series", name: "Number series", sources: [SRC.numbers], practice: "number" },
          { key: "letter-series", name: "Letter series", sources: [SRC.letters], practice: "letter" },
        ],
      },
      {
        key: "timed",
        name: "Timed practice",
        topics: [{ key: "timed-test", name: "A full timed practice test", sources: [SRC.freeTest, SRC.patTest] }],
      },
    ],
  },
];

export const REVIEW_TRACKS: ReviewTrack[] = [
  {
    key: "upcat",
    name: "UPCAT coverage",
    short: "UPCAT",
    description: "Mathematics, Science, Reading Comprehension and Language Proficiency, topic by topic.",
    basis: "Based on The Maroon Bluebook, 4th edition, as listed in your review sheets, with the videos they link for each topic.",
    subjects: UPCAT_SUBJECTS,
  },
  {
    key: "abstract",
    name: "Abstract reasoning",
    short: "Abstract reasoning",
    description: "Figure series, matrices, odd one out, analogies, and number and letter series, with practice built in.",
    basis:
      "Abstract or mental-ability sections appear in several college entrance tests; check each exam's official coverage. Sources are test-prep guides, a university careers page and Wikipedia, each named on the topic.",
    subjects: ABSTRACT_SUBJECTS,
  },
];

export function topicKey(track: string, subject: string, section: string, topic: string) {
  return `${track}/${subject}/${section}/${topic}`;
}

export type FlatTopic = ReviewTopic & { itemKey: string; track: string; subject: string; section: string };

export function flatTopics(track?: string): FlatTopic[] {
  return REVIEW_TRACKS.filter((t) => !track || t.key === track).flatMap((t) =>
    t.subjects.flatMap((s) =>
      s.sections.flatMap((sec) => sec.topics.map((topic) => ({ ...topic, itemKey: topicKey(t.key, s.key, sec.key, topic.key), track: t.key, subject: s.key, section: sec.key }))),
    ),
  );
}

export const KNOWN_KEYS = new Set(flatTopics().map((t) => t.itemKey));

/** Subject and section key for topics imported from a sheet that the coverage doesn't list. */
export const IMPORTED = "_imported";

/** Section key for a subject's mock exams. They come only from the student's own sheets, so the section shows only when it has some. */
export const MOCKS = "_mocks";

export function isKnownSection(track: string, subject: string, section: string) {
  if (subject === IMPORTED && section === IMPORTED) return REVIEW_TRACKS.some((t) => t.key === track);
  return REVIEW_TRACKS.some(
    (t) => t.key === track && t.subjects.some((s) => s.key === subject && (section === MOCKS || s.sections.some((sec) => sec.key === section))),
  );
}

/* ---------- Importing progress from a review sheet ---------- */

export function normalizeName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|of|and|a|an|ng)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Reads a status word the way review sheets write it. */
export function parseStatus(cell: string): ReviewStatus | null {
  const s = cell.trim().toLowerCase().replace(/[’']/g, "'");
  if (!s || s.length > 30) return null;
  if (/^(finished|done|complete|completed|mastered|✓|✔)$/.test(s)) return "finished";
  if (/^(in progress|ongoing|on going|studying|started|learning|in-progress)$/.test(s)) return "in_progress";
  if (/^(needs? review|to review|review|revisit|reviewing)$/.test(s)) return "review";
  if (/^(haven'?t started|have not started|not started|not yet|todo|to do|pending)$/.test(s)) return "not_started";
  return null;
}

export type SheetRow = { name: string; status: ReviewStatus; url: string | null };

/**
 * Finds topic rows in a sheet laid out like the owner's trackers: a topic name,
 * then its status, then optionally a link, repeated across column groups.
 */
export function parseSheetRows(rows: string[][]): SheetRow[] {
  const out: SheetRow[] = [];
  for (const row of rows) {
    for (let i = 1; i < row.length; i++) {
      const status = parseStatus(row[i] ?? "");
      if (!status) continue;
      const name = (row[i - 1] ?? "").trim();
      if (!name || parseStatus(name) || /^https?:\/\//i.test(name) || name.length > 120) continue;
      const next = (row[i + 1] ?? "").trim();
      out.push({ name, status, url: /^https?:\/\/\S+$/i.test(next) ? next : null });
    }
  }
  return out;
}

/** Minimal CSV parser (quotes, doubled quotes, newlines inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/** Pasted cells from Google Sheets or Excel arrive tab-separated; CSV otherwise. */
export function parsePasted(text: string): string[][] {
  if (text.includes("\t")) return text.split(/\r?\n/).map((line) => line.split("\t"));
  return parseCsv(text);
}

/** The spreadsheet ID and tab from a Google Sheets link, or null. */
export function parseSheetLink(link: string): { id: string; gid: string | null } | null {
  const m = link.trim().match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]{20,80})/);
  if (!m?.[1]) return null;
  const gid = link.match(/[#&?]gid=(\d{1,15})/)?.[1] ?? null;
  return { id: m[1], gid };
}

export type ImportMatch = { itemKey: string; name: string; status: ReviewStatus; url: string | null; matchedTo: string };

/** Names as the owner's sheets spell them, for topics whose names were tidied here. */
const SHEET_ALIASES: Record<string, string> = {
  "Fractions and Decimal": "Fractions and Decimals",
  "Comic Strips, Editorial Cartoon": "Comic Strips and Editorial Cartoons",
  "Discounts, Markups, Interests Conversion": "Discounts, Markups, Interest and Conversions",
  "Real and Imaginary Numbers Number Properties": "Real and Imaginary Numbers, Number Properties",
  "Translation, Simplification": "Translation and Simplification",
  "Main Part of the Sentences": "Main Parts of the Sentence",
  "Special Agreements": "Special Cases of Agreement",
  "Use of Context Clue": "Context Clues",
  "Units and Measurement Matter": "Units and Measurement",
  "Mixtures and Solutions Properties": "Mixtures and Solutions",
  "Atoms, Compounds, lons": "Atoms, Compounds, Ions",
  "Mole, Avogadro's Number lons and lonic": "Mole, Avogadro's Number, Ions and Ionic Compounds",
  "Compounds Shells, Subshells, Orbitals": "Shells, Subshells and Orbitals",
  /* The second UPCAT tracker's spellings. */
  Mythology: "Mythology and Fable",
  Fable: "Mythology and Fable",
  "Kinetic Formula": "Kinematic Formulas",
  "Metal and Non-metal Families": "Metals and Nonmetals Families",
  Electronegativiity: "Electronegativity",
  "Main Parts of a Sentence": "Main Parts of the Sentence",
  "Subject-Verb Agreement": "Subject-Verb",
  "Pronoun-Antecedent Agreement": "Pronoun-Antecedent",
  "Basic Sentence Structure": "Basic Sentence Structures",
  "Algebraic Expression": "Algebraic Expressions",
  "Discounts, Markups, Interests, Conversion": "Discounts, Markups, Interest and Conversions",
  "Mole, Avogadro's Number": "Mole, Avogadro's Number, Ions and Ionic Compounds",
  "Real and Imaginary Numbers": "Real and Imaginary Numbers, Number Properties",
};
/* Section headings that some sheets give a status to; they aren't topics. */
const SHEET_HEADINGS = new Set(["chemistry", "physics", "biology", "algebra", "geometry", "arithmetic", "trigonometry", "statistics", "astronomy", "earth science", "general science", "error identification", "agreement", "english", "tagalog", "parts of speech", "cell biology", "human biology", "functions and graphs"]);

/** Matches sheet rows to coverage topics by name; the rest are returned as unmatched. */
export function matchRows(rows: SheetRow[], track: string) {
  const topics = flatTopics(track);
  const byName = new Map<string, FlatTopic>();
  for (const t of topics) if (!byName.has(normalizeName(t.name))) byName.set(normalizeName(t.name), t);
  for (const [alias, real] of Object.entries(SHEET_ALIASES)) {
    const t = byName.get(normalizeName(real));
    if (t) byName.set(normalizeName(alias), t);
  }
  rows = rows.filter((r) => !SHEET_HEADINGS.has(normalizeName(r.name)) || byName.has(normalizeName(r.name)));
  const matched: ImportMatch[] = [];
  const unmatched: SheetRow[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const t = byName.get(normalizeName(row.name));
    if (t && !seen.has(t.itemKey)) {
      seen.add(t.itemKey);
      matched.push({ itemKey: t.itemKey, name: row.name, status: row.status, url: row.url, matchedTo: t.name });
    } else if (!t) unmatched.push(row);
  }
  return { matched, unmatched };
}

/* ---------- Mock exams linked from a review sheet ---------- */

export type SheetMock = { name: string; url: string; context: string | null };
export type MockMatch = { name: string; url: string; subjectKey: string; sectionKey: string };

/** A file in Google Drive, Docs, Slides or Forms (not another sheet). */
const FILE_LINK = /^https:\/\/(drive|docs)\.google\.com\/(?!spreadsheets\/)\S+$/i;
const MOCK_NAME = /\b(mock|practice (test|exam)|sample (test|exam))/i;
const MOCK_COLUMN = /\b(mock|exams?|examination|tests?|quiz)\b/i;
const HEADER_WORD = /\b(lesson|topics?|progress|status|links?|mock|exams?|examination|notes?)\b/i;
const isUrl = (cell: string) => /^https?:\/\//i.test(cell);

/**
 * Finds mock exams linked from a sheet laid out like the owner's trackers: a
 * Drive link in a MOCK EXAMINATION column beside a heading or topic, or a row
 * like "Mock Test for Mathematics" followed by its link. The name is the
 * nearest text left of the link; `context` is the last one-cell row above it
 * (usually the tab's title, like "MATHEMATICS"), used when the name alone
 * doesn't say which subject the exam belongs to.
 */
export function parseSheetMocks(rows: string[][]): SheetMock[] {
  const out: SheetMock[] = [];
  let header: string[] = [];
  let context: string | null = null;
  for (const raw of rows) {
    const row = raw.map((c) => (c ?? "").trim());
    const filled = row.filter(Boolean);
    if (!filled.length) continue;
    const hasUrl = filled.some(isUrl);
    if (filled.length === 1 && !hasUrl && filled[0]!.length <= 60) context = filled[0]!;
    if (!hasUrl && filled.length >= 2 && filled.some((c) => HEADER_WORD.test(c)) && !filled.some((c) => parseStatus(c))) header = row;
    for (let i = 1; i < row.length; i++) {
      const url = row[i]!;
      if (url.length > 500 || !FILE_LINK.test(url)) continue;
      let name = "";
      for (let j = i - 1; j >= 0 && !name; j--) if (row[j] && !isUrl(row[j]!) && !parseStatus(row[j]!)) name = row[j]!;
      if (!name || name.length > 100) continue;
      if (MOCK_NAME.test(name) || MOCK_COLUMN.test(header[i] ?? "")) out.push({ name, url, context });
    }
  }
  return out;
}

/** Places each mock exam in the subject its name (or the tab it sits in) points to, once per link. */
export function matchMocks(mocks: SheetMock[], track: string): MockMatch[] {
  const t = REVIEW_TRACKS.find((x) => x.key === track);
  if (!t) return [];
  const subjectOf = new Map<string, string>();
  const add = (name: string, subject: string) => {
    const key = normalizeName(name);
    if (key && !subjectOf.has(key)) subjectOf.set(key, subject);
  };
  for (const s of t.subjects) add(s.name, s.key);
  for (const s of t.subjects) for (const sec of s.sections) add(sec.name, s.key);
  for (const s of t.subjects) for (const sec of s.sections) for (const topic of sec.topics) add(topic.name, s.key);
  for (const [alias, real] of Object.entries(SHEET_ALIASES)) {
    const subject = subjectOf.get(normalizeName(real));
    if (subject) add(alias, subject);
  }
  const resolve = (text: string | null) =>
    text ? (subjectOf.get(normalizeName(text.replace(/\b(mock|practice|sample)\s+(tests?|exams?|examinations?)\b/gi, " ").replace(/\bfor\b/gi, " "))) ?? null) : null;

  const seen = new Set<string>();
  const out: MockMatch[] = [];
  for (const m of mocks) {
    if (seen.has(m.url)) continue;
    seen.add(m.url);
    const subject = resolve(m.name) ?? resolve(m.context);
    const name = MOCK_NAME.test(m.name) ? m.name : `${m.name} mock exam`;
    out.push({ name: name.slice(0, 120), url: m.url, subjectKey: subject ?? IMPORTED, sectionKey: subject ? MOCKS : IMPORTED });
  }
  return out;
}
