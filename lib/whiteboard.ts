/**
 * Whiteboard lessons: the shared format between the AI, the server and the board.
 *
 * The model answers in JSON Lines so the board can start drawing as soon as the
 * first step arrives: one header line, then one line per step. Each step has what
 * Lumi says out loud and the short notes that appear on the board meanwhile.
 * This file has no server-only code, so the board parses the same way as the server.
 */

export type BoardItem =
  | { t: "heading"; text: string }
  | { t: "text"; text: string }
  | { t: "label"; text: string }
  | { t: "math"; tex: string }
  | { t: "list"; items: string[] }
  | { t: "table"; rows: string[][] }
  | { t: "icon"; name: string }
  | { t: "answer"; text: string }
  | { t: "note"; text: string };

export type BoardStep = { say: string; write: BoardItem[] };
export type BoardHeader = { title: string; problem: string };

export type BoardSection = {
  /** What the student asked (or a description of their photo). */
  question: string;
  photo?: boolean;
  title: string;
  steps: BoardStep[];
  createdAt: string;
};

export const BOARD_ICONS = [
  "flask",
  "atom",
  "dna",
  "leaf",
  "globe",
  "calculator",
  "ruler",
  "triangle",
  "sigma",
  "chart",
  "lightbulb",
  "book",
  "magnet",
  "bolt",
  "sun",
  "heart",
  "brain",
  "microscope",
  "scale",
  "clock",
  "coins",
  "landmark",
  "language",
  "music",
  "code",
  "rocket",
  "droplet",
  "flame",
  "mountain",
  "target",
  "pencil",
] as const;

const MAX_TEXT = 400;
const MAX_STEPS = 16;
const MAX_ITEMS = 8;

/**
 * Models often write LaTeX inside JSON strings with single backslashes ("\frac"),
 * which JSON reads as escapes (\f, \t, \b, \r, \n) and silently corrupts. A
 * backslash followed by two or more letters is LaTeX, so it is doubled before
 * parsing; real escapes (\", \\, \n before a non-letter, ሴ) are kept.
 */
export function repairLatexEscapes(line: string) {
  let out = "";
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = line[i + 1] ?? "";
    if (next === "\\") {
      out += "\\\\";
      i++;
      continue;
    }
    if (next === "u" && /^[0-9a-fA-F]{4}$/.test(line.slice(i + 2, i + 6))) {
      out += "\\u";
      i++;
      continue;
    }
    if (/[a-zA-Z]/.test(next) && /[a-zA-Z]/.test(line[i + 2] ?? "")) {
      out += "\\\\";
      continue;
    }
    if (next && `"/bfnrtu`.includes(next)) {
      out += `\\${next}`;
      i++;
      continue;
    }
    /* A lone backslash before anything else (e.g. "\,", "\{", "\%") is LaTeX too. */
    out += "\\\\";
  }
  return out;
}

function str(value: unknown, max = MAX_TEXT) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function normaliseItem(raw: unknown): BoardItem | null {
  if (typeof raw === "string") return raw.trim() ? { t: "text", text: str(raw) } : null;
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const kind = str(o.t ?? o.type ?? o.kind, 20).toLowerCase();
  const text = str(o.text ?? o.content ?? o.value);
  switch (kind) {
    case "heading":
    case "title":
      return text ? { t: "heading", text: text.slice(0, 120) } : null;
    case "label":
    case "section":
      return text ? { t: "label", text: text.slice(0, 80) } : null;
    case "math":
    case "formula":
    case "equation": {
      const tex = str(o.tex ?? o.latex ?? o.formula ?? o.text);
      return tex ? { t: "math", tex } : null;
    }
    case "list":
    case "bullets": {
      const items = Array.isArray(o.items) ? o.items.map((x) => str(x)).filter(Boolean).slice(0, 8) : [];
      return items.length ? { t: "list", items } : null;
    }
    case "table": {
      const rows = Array.isArray(o.rows)
        ? o.rows
            .filter(Array.isArray)
            .slice(0, 8)
            .map((r) => (r as unknown[]).slice(0, 5).map((c) => str(c, 80)))
        : [];
      return rows.length ? { t: "table", rows } : null;
    }
    case "icon":
    case "doodle": {
      const name = str(o.name ?? o.icon ?? o.text, 30).toLowerCase();
      return (BOARD_ICONS as readonly string[]).includes(name) ? { t: "icon", name } : null;
    }
    case "answer":
    case "result":
      return text ? { t: "answer", text: text.slice(0, 160) } : null;
    case "note":
    case "tip":
    case "warning":
      return text ? { t: "note", text } : null;
    default:
      return text ? { t: "text", text } : null;
  }
}

function normaliseStep(raw: Record<string, unknown>): BoardStep | null {
  const say = str(raw.say ?? raw.speech ?? raw.narration, 600);
  const list = raw.write ?? raw.items ?? raw.board;
  const write = (Array.isArray(list) ? list : []).map(normaliseItem).filter((x): x is BoardItem => x !== null).slice(0, MAX_ITEMS);
  if (!say && write.length === 0) return null;
  return { say, write };
}

/* Repair first: "\frac" and "\times" are valid JSON escapes, so a plain parse would succeed with garbled maths. */
function tryParse(text: string): unknown {
  try {
    return JSON.parse(repairLatexEscapes(text));
  } catch {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  }
}

/**
 * Parses whatever has arrived so far. Incomplete trailing text is left for the
 * next call unless `final` is set. Objects split across lines (pretty-printed
 * JSON) are joined until they parse; code fences and chatter are skipped.
 */
export function parseBoard(text: string, final = false): { header: BoardHeader | null; steps: BoardStep[] } {
  const lines = text.split("\n");
  if (!final) lines.pop();
  let header: BoardHeader | null = null;
  const steps: BoardStep[] = [];
  let pending = "";

  const take = (value: unknown) => {
    const objects = Array.isArray(value) ? value : [value];
    for (const obj of objects) {
      if (!obj || typeof obj !== "object") continue;
      const o = obj as Record<string, unknown>;
      if (Array.isArray(o.steps)) {
        if (!header && (o.title || o.problem)) header = { title: str(o.title, 120), problem: str(o.problem, 500) };
        take(o.steps);
        continue;
      }
      if (!header && ("title" in o || "problem" in o) && !("say" in o) && !("write" in o)) {
        header = { title: str(o.title, 120), problem: str(o.problem, 500) };
        continue;
      }
      const step = normaliseStep(o);
      if (step && steps.length < MAX_STEPS) steps.push(step);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("```")) continue;
    const candidate = pending ? `${pending}\n${line}` : line;
    if (!candidate.startsWith("{") && !candidate.startsWith("[")) {
      pending = "";
      continue;
    }
    const value = tryParse(candidate);
    if (value === undefined) {
      /* Give up on a fragment that grows implausibly long without parsing. */
      pending = candidate.length > 12_000 ? "" : candidate;
      continue;
    }
    pending = "";
    take(value);
  }
  return { header, steps };
}

/** Plain text for speech: no LaTeX, no dollar signs. */
/**
 * Splits what Lumi says into sentences, so speech and the caption move one sentence
 * at a time. Never splits inside $...$, after "e.g." and similar, or in decimals.
 */
export function splitSpeech(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const pieces: string[] = [];
  let start = 0;
  let math = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean.charAt(i);
    if (ch === "$") math = !math;
    if (math || (ch !== "." && ch !== "!" && ch !== "?")) continue;
    let end = i + 1;
    while (end < clean.length && `"')”’]`.includes(clean.charAt(end))) end++;
    if (clean.charAt(end) !== " " || !/[A-Z0-9"'(“]/.test(clean.charAt(end + 1))) continue;
    const lastWord = clean.slice(start, end).split(" ").pop() ?? "";
    if (/^\(?(e\.g|i\.e|vs|dr|mr|mrs|ms|approx)\.$/i.test(lastWord)) continue;
    pieces.push(clean.slice(start, end));
    start = end + 1;
    i = end;
  }
  if (start < clean.length) pieces.push(clean.slice(start));
  /* A very short piece ("Great!") reads better joined to the sentence after it. */
  const merged: string[] = [];
  let carry = "";
  for (const piece of pieces) {
    const joined = carry ? `${carry} ${piece}` : piece;
    if (joined.length < 16) carry = joined;
    else {
      merged.push(joined);
      carry = "";
    }
  }
  if (carry) {
    if (merged.length) merged[merged.length - 1] += ` ${carry}`;
    else merged.push(carry);
  }
  return merged;
}

export function speakable(text: string) {
  return text
    .replace(/\$/g, "")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1 over $2")
    .replace(/\\(times|cdot)/g, " times ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}^_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
