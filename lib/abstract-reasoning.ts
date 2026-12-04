/**
 * Abstract reasoning practice, generated from rules rather than written by AI,
 * so every answer is correct by construction and every explanation names the
 * rule that produced it. Odd-one-out questions are checked so that no second
 * visible property singles out a different figure.
 *
 * Runs in the browser (uses Math.random); call only after mount.
 */

export type Fill = "none" | "half" | "solid";
export type Figure = {
  glyph: "arrow" | "poly";
  /** Polygon sides (arrows ignore it). */
  sides: number;
  /** Arrow rotation in degrees, clockwise from pointing up (polygons ignore it). */
  rot: number;
  fill: Fill;
  dots: number;
  /** Corner marker: 0 top-left, 1 top-right, 2 bottom-right, 3 bottom-left. */
  corner: number | null;
};

export type FigureQuestion = {
  kind: "figure" | "matrix" | "odd";
  prompt: string;
  /** Series cells in order, or the 3×3 grid row by row with null for the gap. Empty for odd one out. */
  cells: (Figure | null)[];
  options: Figure[];
  answer: number;
  explanation: string;
};
export type TextQuestion = {
  kind: "number" | "letter";
  prompt: string;
  terms: string[];
  options: string[];
  answer: number;
  explanation: string;
};
export type ArQuestion = FigureQuestion | TextQuestion;
export type ArKind = ArQuestion["kind"];

export const AR_KIND_LABEL: Record<ArKind, string> = {
  figure: "Figure series",
  matrix: "Matrices",
  odd: "Odd one out",
  number: "Number series",
  letter: "Letter series",
};

/* ---------- helpers ---------- */

const rand = (n: number) => Math.floor(Math.random() * n);
const randInt = (lo: number, hi: number) => lo + rand(hi - lo + 1);
function pick<T>(items: readonly T[]): T {
  return items[rand(items.length)] as T;
}
function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
const mod = (n: number, m: number) => ((n % m) + m) % m;

const FILLS: Fill[] = ["none", "half", "solid"];
const FILL_WORD: Record<Fill, string> = { none: "empty", half: "half shaded", solid: "solid" };
const SHAPE_NAME: Record<number, string> = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon" };
const CORNER_NAME = ["top-left", "top-right", "bottom-right", "bottom-left"];

export function figureKey(f: Figure) {
  return [f.glyph, f.glyph === "poly" ? f.sides : 0, f.glyph === "arrow" ? mod(f.rot, 360) : 0, f.fill, f.dots, f.corner ?? "-"].join("|");
}

function describe(f: Figure) {
  const shape = f.glyph === "arrow" ? `an arrow pointing ${direction(f.rot)}` : `a ${SHAPE_NAME[f.sides] ?? `${f.sides}-sided shape`}`;
  const parts = [`${shape}, ${FILL_WORD[f.fill]}`];
  if (f.dots > 0) parts.push(`${f.dots} dot${f.dots === 1 ? "" : "s"}`);
  if (f.corner !== null) parts.push(`the marker in the ${CORNER_NAME[f.corner]} corner`);
  return parts.length > 2 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join(", with ");
}

function direction(rot: number) {
  return ["up", "up-right", "right", "down-right", "down", "down-left", "left", "up-left"][mod(Math.round(rot / 45), 8)] as string;
}

function base(): Figure {
  return { glyph: "poly", sides: 4, rot: 0, fill: "none", dots: 0, corner: null };
}

/** Builds distinct wrong options from mutations of the answer. */
function distinctOptions(answer: Figure, mutations: (() => Figure)[], count = 3): { options: Figure[]; answer: number } {
  const seen = new Set([figureKey(answer)]);
  const wrong: Figure[] = [];
  for (let tries = 0; tries < 200 && wrong.length < count && mutations.length; tries++) {
    const candidate = pick(mutations)();
    const key = figureKey(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    wrong.push(candidate);
  }
  const options = shuffle([answer, ...wrong]);
  return { options, answer: options.findIndex((o) => figureKey(o) === figureKey(answer)) };
}

/* ---------- figure series ---------- */

type Rule = "rot" | "sides" | "fill" | "dots" | "corner";

export function figureSeries(level: 1 | 2 = 1): FigureQuestion {
  const glyphRule: Rule = pick(["rot", "sides"] as const);
  const extras = shuffle<Rule>(["fill", "dots", "corner"]).slice(0, level === 1 ? 1 : 2);
  const rules = new Set<Rule>([glyphRule, ...extras]);

  const rotStart = rand(8) * 45;
  const rotStep = pick([45, 90, -90, 135]);
  const sidesStart = 3;
  const fillCycle = Math.random() < 0.5 ? shuffle(FILLS).slice(0, 2) : shuffle(FILLS);
  const fillConst = pick(FILLS);
  const dotsUp = Math.random() < 0.6;
  const cornerStart = rand(4);
  const cornerStep = pick([1, -1, 2]);
  const constSides = pick([4, 5, 6]);

  const at = (k: number): Figure => ({
    glyph: rules.has("rot") ? "arrow" : "poly",
    sides: rules.has("sides") ? sidesStart + k : constSides,
    rot: rules.has("rot") ? mod(rotStart + rotStep * k, 360) : 0,
    fill: rules.has("fill") ? (fillCycle[k % fillCycle.length] as Fill) : fillConst,
    dots: rules.has("dots") ? (dotsUp ? k + 1 : 5 - k) : 0,
    corner: rules.has("corner") ? mod(cornerStart + cornerStep * k, 4) : null,
  });

  const cells = [0, 1, 2, 3].map(at);
  const answer = at(4);
  const mutate: Record<Rule, (f: Figure) => Figure> = {
    rot: (f) => ({ ...f, rot: mod(f.rot + pick([rotStep, -rotStep, 180]), 360) }),
    sides: (f) => ({ ...f, sides: f.sides + pick([1, -1]) }),
    fill: (f) => ({ ...f, fill: pick(FILLS.filter((x) => x !== f.fill)) }),
    dots: (f) => ({ ...f, dots: Math.max(0, f.dots + pick([1, -1])) }),
    corner: (f) => ({ ...f, corner: mod((f.corner ?? 0) + pick([1, 2, 3]), 4) }),
  };
  const active = [...rules];
  const mutations = [
    ...active.map((r) => () => mutate[r](answer)),
    () => {
      const [a, b] = shuffle(active);
      return a && b ? mutate[b](mutate[a](answer)) : mutate[glyphRule](answer);
    },
    () => ({ ...cells[3]! }),
  ];

  const why: string[] = [];
  if (rules.has("rot")) why.push(`the arrow turns ${Math.abs(rotStep)}° ${rotStep > 0 ? "clockwise" : "counterclockwise"} each step`);
  if (rules.has("sides")) why.push("the shape gains one side each step (triangle, square, pentagon, hexagon…)");
  if (rules.has("fill"))
    why.push(fillCycle.length === 2 ? `the shading alternates ${FILL_WORD[fillCycle[0]!]}, ${FILL_WORD[fillCycle[1]!]}` : `the shading cycles ${fillCycle.map((f) => FILL_WORD[f]).join(" → ")}`);
  if (rules.has("dots")) why.push(dotsUp ? "there is one more dot each step" : "there is one fewer dot each step");
  if (rules.has("corner"))
    why.push(cornerStep === 2 ? "the marker jumps to the opposite corner each step" : `the marker moves one corner ${cornerStep > 0 ? "clockwise" : "counterclockwise"} each step`);

  return {
    kind: "figure",
    prompt: "Which figure comes next in the series?",
    cells,
    ...distinctOptions(answer, mutations),
    explanation: `${capitalise(joinRules(why))}. So the fifth figure is ${describe(answer)}.`,
  };
}

/* ---------- matrices ---------- */

export function matrix(level: 1 | 2 = 1): FigureQuestion {
  const combos: ("rows" | "cols" | "latin")[][] = level === 1 ? [["rows", "cols"], ["rows", "latin"], ["cols", "latin"]] : [["rows", "cols", "latin"]];
  const use = new Set(pick(combos));
  const rowSides = shuffle([3, 4, 5, 6]).slice(0, 3);
  const dotStart = pick([1, 2]);
  const colDots = [dotStart, dotStart + 1, dotStart + 2];
  const fills = shuffle(FILLS);
  const shift = pick([1, 2]);
  const constSides = pick([4, 5, 6]);
  const constFill = pick(FILLS);

  const cell = (r: number, c: number): Figure => ({
    ...base(),
    sides: use.has("rows") ? (rowSides[r] as number) : constSides,
    dots: use.has("cols") ? (colDots[c] as number) : 0,
    fill: use.has("latin") ? (fills[mod(c + r * shift, 3)] as Fill) : constFill,
  });
  const cells: (Figure | null)[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(r === 2 && c === 2 ? null : cell(r, c));
  const answer = cell(2, 2);

  const mutations: (() => Figure)[] = [];
  if (use.has("rows")) mutations.push(() => ({ ...answer, sides: pick(rowSides.filter((s) => s !== answer.sides)) }));
  if (use.has("cols")) mutations.push(() => ({ ...answer, dots: pick(colDots.filter((d) => d !== answer.dots)) }));
  if (use.has("latin")) mutations.push(() => ({ ...answer, fill: pick(FILLS.filter((f) => f !== answer.fill)) }));
  mutations.push(() => ({ ...cell(2, 1) }), () => ({ ...cell(1, 2) }));
  if (mutations.length < 4) mutations.push(() => ({ ...answer, sides: answer.sides + 1 }));

  const why: string[] = [];
  if (use.has("rows")) why.push("each row keeps one shape");
  if (use.has("cols")) why.push(`across every row the dots go ${colDots.join(", ")}`);
  if (use.has("latin")) why.push("every row and every column has each shading (empty, half, solid) exactly once");

  return {
    kind: "matrix",
    prompt: "Which figure completes the grid?",
    cells,
    ...distinctOptions(answer, mutations),
    explanation: `${capitalise(joinRules(why))}. The bottom row needs ${describe(answer)}.`,
  };
}

/* ---------- odd one out ---------- */

const FEATURES: Record<string, (f: Figure) => string | number | boolean> = {
  shape: (f) => f.sides,
  shading: (f) => f.fill,
  dots: (f) => f.dots,
  "even sides": (f) => f.sides % 2 === 0,
  "even dots": (f) => f.dots % 2 === 0,
  "dots equal sides": (f) => f.dots === f.sides,
};

/** Indexes that differ from four figures that all agree, for any visible property. */
export function oddCandidates(figures: Figure[]) {
  const found = new Set<number>();
  for (const feature of Object.values(FEATURES)) {
    const values = figures.map(feature);
    values.forEach((v, i) => {
      const others = values.filter((_, j) => j !== i);
      if (others.every((o) => o === others[0]) && others[0] !== v) found.add(i);
    });
  }
  return found;
}

export function oddOneOut(): FigureQuestion {
  for (let attempt = 0; attempt < 400; attempt++) {
    const rule = pick(["dots-sides", "even-sides", "shading", "even-dots"] as const);
    const figures: Figure[] = [];
    const odd = rand(5);
    for (let i = 0; i < 5; i++) {
      const f: Figure = { ...base(), sides: randInt(3, 6), fill: pick(FILLS), dots: randInt(1, 5) };
      const isOdd = i === odd;
      if (rule === "dots-sides") f.dots = isOdd ? f.sides + pick([1, -1]) : f.sides;
      if (rule === "even-sides") f.sides = isOdd ? pick([3, 5]) : pick([4, 6]);
      if (rule === "even-dots") f.dots = isOdd ? pick([1, 3, 5]) : pick([2, 4]);
      figures.push(f);
    }
    if (rule === "shading") {
      const common = pick(FILLS);
      figures.forEach((f, i) => (f.fill = i === odd ? pick(FILLS.filter((x) => x !== common)) : common));
    }
    if (new Set(figures.map(figureKey)).size < 5) continue;
    const candidates = oddCandidates(figures);
    if (candidates.size !== 1 || !candidates.has(odd)) continue;
    const o = figures[odd]!;
    const explanation = {
      "dots-sides": `In four figures the number of dots equals the number of sides. Figure ${letter(odd)} is a ${SHAPE_NAME[o.sides]} with ${o.dots} dots.`,
      "even-sides": `Four shapes have an even number of sides. Figure ${letter(odd)} is a ${SHAPE_NAME[o.sides]}, with ${o.sides}.`,
      "even-dots": `Four figures have an even number of dots. Figure ${letter(odd)} has ${o.dots}.`,
      shading: `Four figures share the same shading. Figure ${letter(odd)} is ${FILL_WORD[o.fill]}.`,
    }[rule];
    return { kind: "odd", prompt: "Which figure is the odd one out?", cells: [], options: figures, answer: odd, explanation };
  }
  return oddOneOutFallback();
}

function oddOneOutFallback(): FigureQuestion {
  const figures: Figure[] = [3, 4, 5, 6, 4].map((s, i) => ({ ...base(), sides: s, dots: i === 4 ? 3 : s, fill: i % 2 ? "solid" : "none" }));
  /* Figures 0–3 have dots equal to sides; figure 4 (a square with 3 dots) breaks it. */
  return {
    kind: "odd",
    prompt: "Which figure is the odd one out?",
    cells: [],
    options: figures,
    answer: 4,
    explanation: "In four figures the number of dots equals the number of sides. Figure E is a square with 3 dots.",
  };
}

/* ---------- number series ---------- */

function numberOptions(answer: number, wrong: number[]): { options: string[]; answer: number } {
  const set = new Set<number>([answer]);
  const list = [answer];
  for (const w of [...wrong, answer + 1, answer - 1, answer + 2, answer - 2, answer + 10]) {
    if (list.length >= 4) break;
    if (!Number.isFinite(w) || set.has(w)) continue;
    set.add(w);
    list.push(w);
  }
  const options = shuffle(list);
  return { options: options.map(String), answer: options.indexOf(answer) };
}

export function numberSeries(): TextQuestion {
  const type = pick(["arith", "geo", "second", "alt", "fib", "square", "double"] as const);
  let terms: number[] = [];
  let answer = 0;
  let explanation = "";
  let wrong: number[] = [];
  if (type === "arith") {
    const a = randInt(2, 40);
    const d = pick([-1, 1]) * randInt(3, 13);
    terms = [0, 1, 2, 3, 4].map((k) => a + d * k);
    answer = a + d * 5;
    wrong = [answer + d, answer - d + 1, answer + Math.sign(d)];
    explanation = `Each term ${d > 0 ? "adds" : "subtracts"} ${Math.abs(d)}: ${terms.at(-1)} ${d > 0 ? "+" : "−"} ${Math.abs(d)} = ${answer}.`;
  } else if (type === "geo") {
    const a = randInt(1, 5);
    const r = pick([2, 3]);
    terms = [0, 1, 2, 3, 4].map((k) => a * r ** k);
    answer = a * r ** 5;
    const last = terms.at(-1)!;
    wrong = [last + (last - terms.at(-2)!), answer + r, answer - a];
    explanation = `Each term is multiplied by ${r}: ${last} × ${r} = ${answer}.`;
  } else if (type === "second") {
    const a = randInt(1, 20);
    const d0 = randInt(1, 5);
    const dd = randInt(1, 4);
    terms = [a];
    for (let k = 0; k < 4; k++) terms.push(terms[k]! + d0 + dd * k);
    const nextDiff = d0 + dd * 4;
    answer = terms.at(-1)! + nextDiff;
    wrong = [terms.at(-1)! + nextDiff - dd, answer + dd, answer + 1];
    explanation = `The differences grow by ${dd}: ${[0, 1, 2, 3].map((k) => d0 + dd * k).join(", ")}, so the next difference is ${nextDiff} and ${terms.at(-1)} + ${nextDiff} = ${answer}.`;
  } else if (type === "alt") {
    const a = randInt(1, 20);
    const p = randInt(2, 6);
    const b = randInt(20, 60);
    const q = -randInt(1, 5);
    terms = [a, b, a + p, b + q, a + 2 * p, b + 2 * q];
    answer = a + 3 * p;
    wrong = [b + 3 * q, answer + p, answer - 1];
    explanation = `Two series take turns. The 1st, 3rd and 5th terms go up by ${p} (${a}, ${a + p}, ${a + 2 * p}); the others go down by ${-q}. Next is the first series again: ${a + 2 * p} + ${p} = ${answer}.`;
  } else if (type === "fib") {
    const x = randInt(1, 6);
    const y = randInt(x, 9);
    terms = [x, y];
    for (let k = 2; k < 6; k++) terms.push(terms[k - 1]! + terms[k - 2]!);
    answer = terms[4]! + terms[5]!;
    wrong = [terms[5]! + (terms[5]! - terms[4]!), terms[5]! * 2, answer + 1];
    explanation = `Each term is the sum of the two before it: ${terms[4]} + ${terms[5]} = ${answer}.`;
  } else if (type === "square") {
    const start = randInt(1, 6);
    const c = pick([0, 0, 1, -1, 2]);
    terms = [0, 1, 2, 3, 4].map((k) => (start + k) ** 2 + c);
    const n = start + 5;
    answer = n * n + c;
    wrong = [answer + 2 * n, terms.at(-1)! + (terms.at(-1)! - terms.at(-2)!), answer - 1];
    explanation =
      c === 0
        ? `These are square numbers: ${start}², ${start + 1}², … so next is ${n}² = ${answer}.`
        : `Each term is a square ${c > 0 ? "plus" : "minus"} ${Math.abs(c)}: ${start}²${c > 0 ? "+" : "−"}${Math.abs(c)}, ${start + 1}²${c > 0 ? "+" : "−"}${Math.abs(c)}, … so next is ${n}² ${c > 0 ? "+" : "−"} ${Math.abs(c)} = ${answer}.`;
  } else {
    const a = randInt(1, 6);
    const add = pick([1, 2, 3, -1]);
    terms = [a];
    for (let k = 0; k < 4; k++) terms.push(terms[k]! * 2 + add);
    answer = terms.at(-1)! * 2 + add;
    wrong = [terms.at(-1)! * 2, answer + add * 2, terms.at(-1)! + (terms.at(-1)! - terms.at(-2)!)];
    explanation = `Each term is doubled, then ${add > 0 ? `${add} is added` : `${-add} is subtracted`}: ${terms.at(-1)} × 2 ${add > 0 ? "+" : "−"} ${Math.abs(add)} = ${answer}.`;
  }
  return { kind: "number", prompt: "Which number comes next?", terms: terms.map(String), ...numberOptions(answer, wrong), explanation };
}

/* ---------- letter series ---------- */

const L = (n: number) => String.fromCharCode(65 + mod(n - 1, 26));
const pos = (n: number) => `${L(n)}(${mod(n - 1, 26) + 1})`;

function letterOptions(answer: string, wrong: string[]) {
  const list = [answer];
  for (const w of wrong) if (list.length < 4 && !list.includes(w)) list.push(w);
  while (list.length < 4) {
    const w = answer.length === 1 ? L(answer.charCodeAt(0) - 64 + randInt(2, 6)) : L(randInt(1, 26)) + L(randInt(1, 26));
    if (!list.includes(w)) list.push(w);
  }
  const options = shuffle(list);
  return { options, answer: options.indexOf(answer) };
}

export function letterSeries(): TextQuestion {
  const type = pick(["skip", "growing", "alt", "pairs"] as const);
  if (type === "pairs") {
    const a = randInt(1, 8);
    const b = randInt(19, 26);
    const s1 = pick([1, 2]);
    const s2 = pick([1, 2]);
    const terms = [0, 1, 2, 3].map((k) => L(a + s1 * k) + L(b - s2 * k));
    const answer = L(a + s1 * 4) + L(b - s2 * 4);
    return {
      kind: "letter",
      prompt: "Which pair comes next?",
      terms,
      ...letterOptions(answer, [L(a + s1 * 4) + L(b - s2 * 3), L(a + s1 * 3) + L(b - s2 * 4), L(a + s1 * 4 + 1) + L(b - s2 * 4)]),
      explanation: `The first letters move forward ${s1} (${[0, 1, 2, 3, 4].map((k) => L(a + s1 * k)).join(", ")}) while the second letters move back ${s2} (${[0, 1, 2, 3, 4].map((k) => L(b - s2 * k)).join(", ")}), so next is ${answer}.`,
    };
  }
  let nums: number[] = [];
  let next = 0;
  let explanation = "";
  let wrong: number[] = [];
  if (type === "skip") {
    const d = pick([2, 3, 4, 5, -2, -3]);
    /* Stay inside A–Z so the positions read naturally. */
    const a = d > 0 ? randInt(1, 26 - d * 5) : randInt(1 - d * 5, 26);
    nums = [0, 1, 2, 3, 4].map((k) => a + d * k);
    next = a + d * 5;
    wrong = [next + 1, next - 1, next + d];
    explanation = `Each letter is ${Math.abs(d)} places ${d > 0 ? "after" : "before"} the last: ${nums.map(pos).join(" → ")}, so next is ${pos(next)}.`;
  } else if (type === "growing") {
    const a = randInt(1, 6);
    nums = [a];
    for (let k = 1; k <= 4; k++) nums.push(nums[k - 1]! + k);
    next = nums.at(-1)! + 5;
    wrong = [nums.at(-1)! + 4, next + 1, nums.at(-1)! + 6];
    explanation = `The gaps grow by one each time (+1, +2, +3, +4): ${nums.map(pos).join(" → ")}, so the next gap is +5 and the answer is ${pos(next)}.`;
  } else {
    const a = randInt(1, 8);
    const p = pick([1, 2, 3]);
    const b = randInt(14, 26);
    const q = -pick([1, 2]);
    nums = [a, b, a + p, b + q, a + 2 * p, b + 2 * q];
    next = a + 3 * p;
    wrong = [b + 3 * q, next + 1, next - 1];
    explanation = `Two series take turns: ${[a, a + p, a + 2 * p].map(pos).join(", ")} moves forward ${p}, while ${[b, b + q, b + 2 * q].map(pos).join(", ")} moves back ${-q}. Next is the first series: ${pos(next)}.`;
  }
  return { kind: "letter", prompt: "Which letter comes next?", terms: nums.map(L), ...letterOptions(L(next), wrong.map(L)), explanation };
}

/* ---------- rounds ---------- */

export function makeQuestion(kind: ArKind, level: 1 | 2 = 1): ArQuestion {
  if (kind === "figure") return figureSeries(level);
  if (kind === "matrix") return matrix(level);
  if (kind === "odd") return oddOneOut();
  if (kind === "number") return numberSeries();
  return letterSeries();
}

export function makeRound(kind: ArKind | "mix", count: number, level: 1 | 2 = 1): ArQuestion[] {
  const kinds: ArKind[] = ["figure", "matrix", "odd", "number", "letter"];
  const round = Array.from({ length: count }, (_, i) => makeQuestion(kind === "mix" ? (kinds[i % kinds.length] as ArKind) : kind, level));
  return kind === "mix" ? shuffle(round) : round;
}

export function letter(i: number) {
  return String.fromCharCode(65 + i);
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function joinRules(parts: string[]) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}
