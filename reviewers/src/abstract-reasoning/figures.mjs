/**
 * Figures for the Abstract Reasoning reviewer, drawn as inline SVG.
 * Each puzzle is specified exactly here, so the answer in the Markdown is
 * correct by construction. Used in the Markdown as <!--fig:name-->.
 */

const INK = "#1b2233";
const FRAME = "#c3cad8";
let uid = 0;

/* ---------- primitives ---------- */

function pts(n, r, cx = 50, cy = 48, rot = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((-90 + rot + (i * 360) / n) * Math.PI) / 180;
    out.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return out.join(" ");
}

function fillOf(fill, id, fallback = "none") {
  if (fill === "solid") return INK;
  if (fill === "half") return `url(#h${id})`;
  if (fill === "stripe") return `url(#s${id})`;
  if (fill === "white") return "#fff";
  return fallback;
}

const SEG = {
  v: [50, 14, 50, 86],
  h: [14, 50, 86, 50],
  d1: [18, 18, 82, 82],
  d2: [82, 18, 18, 82],
  top: [18, 18, 82, 18],
  bottom: [18, 82, 82, 82],
  left: [18, 18, 18, 82],
  right: [82, 18, 82, 82],
};

const CORNERS = [
  [13, 13],
  [87, 13],
  [87, 87],
  [13, 87],
];

function shapeSvg(f, id, inner = false) {
  const r = f.size ?? (inner ? 10 : 24);
  const cx = 50;
  const cy = f.dots ? 44 : 48;
  const fill = fillOf(f.fill, id, inner ? "#fff" : "none");
  const stroke = `stroke="${INK}" stroke-width="${inner ? 2.6 : 3.2}" stroke-linejoin="round"`;
  switch (f.shape) {
    case "circle":
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${stroke}/>`;
    case "poly":
      return `<polygon points="${pts(f.n, f.n === 4 ? r * 0.92 : r, cx, cy, f.rot ?? (f.n === 4 ? 45 : 0))}" fill="${fill}" ${stroke}/>`;
    case "arrow":
      return `<g transform="rotate(${f.rot ?? 0} 50 ${cy})"><path d="M50 ${cy - 28} L68 ${cy - 6} L57 ${cy - 6} L57 ${cy + 24} L43 ${cy + 24} L43 ${cy - 6} L32 ${cy - 6} Z" fill="${fill}" ${stroke}/></g>`;
    case "flag": {
      const t = `${f.mirror === "h" ? "translate(100 0) scale(-1 1)" : ""} ${f.mirror === "v" ? "translate(0 96) scale(1 -1)" : ""}`;
      return `<g transform="${t}"><path d="M36 20 V78" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M36 22 H68 L58 33 L68 44 H36 Z" fill="${fillOf(f.fill ?? "solid", id)}" ${stroke}/></g>`;
    }
    case "letter": {
      const mirror = f.mirror ? "translate(100 0) scale(-1 1)" : "";
      return `<g transform="rotate(${f.rot ?? 0} 50 50) ${mirror}"><text x="50" y="72" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="62" fill="${INK}">${f.ch}</text></g>`;
    }
    default:
      return "";
  }
}

function content(f, id) {
  let s = "";
  for (const k of f.lines ?? []) {
    const [x1, y1, x2, y2] = SEG[k];
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  }
  if (f.shape) s += shapeSvg(f, id);
  if (f.inner) s += shapeSvg({ ...f.inner, dots: f.dots }, id, true);
  const n = f.dots ?? 0;
  for (let i = 0; i < n; i++) {
    const x = 50 + (i - (n - 1) / 2) * 9;
    s += `<circle cx="${x.toFixed(1)}" cy="86" r="3.3" fill="${INK}"/>`;
  }
  if (f.corner != null) {
    const [x, y] = CORNERS[f.corner % 4];
    s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="1.5" fill="${INK}"/>`;
  }
  return s;
}

function defs(id) {
  return `<defs><linearGradient id="h${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="50%" stop-color="${INK}"/><stop offset="50%" stop-color="${INK}" stop-opacity="0"/></linearGradient><pattern id="s${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="2"/></pattern></defs>`;
}

export function tile(f, px = 72, frame = true) {
  const id = ++uid;
  const box = frame ? `<rect x="2" y="2" width="96" height="96" rx="8" fill="#fff" stroke="${FRAME}" stroke-width="1.6"/>` : "";
  return `<svg viewBox="0 0 100 100" width="${px}" height="${px}">${defs(id)}${box}${content(f, id)}</svg>`;
}

function qtile(px = 72) {
  return `<svg viewBox="0 0 100 100" width="${px}" height="${px}"><rect x="3" y="3" width="94" height="94" rx="8" fill="#f6f8fc" stroke="#8a95ad" stroke-width="2" stroke-dasharray="6 5"/><text x="50" y="64" text-anchor="middle" font-family="Segoe UI, Arial" font-weight="700" font-size="40" fill="#8a95ad">?</text></svg>`;
}

const ft = (svg, label = "") => `<span class="ft">${svg}${label ? `<span>${label}</span>` : ""}</span>`;
const LETTERS = ["A", "B", "C", "D", "E"];

export function series(figs, q = true) {
  return `<div class="arow">${figs.map((f) => ft(tile(f))).join("")}${q ? ft(qtile()) : ""}</div>`;
}

export function choices(figs) {
  return `<div class="arow choices">${figs.map((f, i) => ft(tile(f, 66), LETTERS[i])).join("")}</div>`;
}

export function labeled(figs, labels) {
  return `<div class="arow">${figs.map((f, i) => ft(tile(f), labels[i])).join("")}</div>`;
}

export function grid(cells) {
  return `<div class="agrid">${cells.map((c) => (c ? tile(c, 64) : qtile(64))).join("")}</div>`;
}

export function equation(a, b, c) {
  const sep = (t) => `<span class="sep">${t}</span>`;
  return `<div class="arow">${ft(tile(a))}${sep("+")}${ft(tile(b))}${sep("=")}${c ? ft(tile(c)) : ft(qtile())}</div>`;
}

export function analogy(a, b, c) {
  const sep = (t) => `<span class="sep">${t}</span>`;
  return `<div class="arow">${ft(tile(a))}${sep(":")}${ft(tile(b))}${sep("::")}${ft(tile(c))}${sep(":")}${ft(qtile())}</div>`;
}

/* ---------- shorthands ---------- */

const P = (n, o = {}) => ({ shape: "poly", n, ...o });
const C = (o = {}) => ({ shape: "circle", ...o });
const A = (rot, o = {}) => ({ shape: "arrow", rot, ...o });
const L = (lines, o = {}) => ({ lines, ...o });
const T = (o = {}) => P(3, o);
const SQ = (o = {}) => P(4, o);
const LET = (ch, rot = 0, mirror = false) => ({ shape: "letter", ch, rot, mirror });

/* ---------- paper folding ---------- */

function paper({ rect, dashes = [], arrow = null, holes = [], px = 80, faint = null }) {
  let s = `<svg viewBox="0 0 100 100" width="${px}" height="${px}">`;
  if (faint) s += `<rect x="${faint[0]}" y="${faint[1]}" width="${faint[2]}" height="${faint[3]}" fill="none" stroke="#c3cad8" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  s += `<rect x="${rect[0]}" y="${rect[1]}" width="${rect[2]}" height="${rect[3]}" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`;
  for (const [x1, y1, x2, y2] of dashes) s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2f5fd0" stroke-width="2" stroke-dasharray="5 4"/>`;
  if (arrow) s += `<path d="${arrow}" fill="none" stroke="#b42335" stroke-width="2.2" marker-end="url(#pa)"/><defs><marker id="pa" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#b42335"/></marker></defs>`;
  for (const [x, y] of holes) s += `<circle cx="${x}" cy="${y}" r="5" fill="${INK}"/>`;
  return s + "</svg>";
}

const FULL = [10, 10, 80, 80];
const RIGHT = [50, 10, 40, 80];
const BOTTOM = [10, 50, 80, 40];
const QUARTER = [50, 50, 40, 40];

const foldV = paper({ rect: FULL, dashes: [[50, 6, 50, 94]], arrow: "M30 40 Q50 20 70 40" });
const foldH = paper({ rect: FULL, dashes: [[6, 50, 94, 50]], arrow: "M40 30 Q20 50 40 70" });

function steps(...svgs) {
  return `<div class="arow">${svgs.map((s, i) => ft(s, `step ${i + 1}`)).join("")}</div>`;
}
function paperChoices(holeSets) {
  return `<div class="arow choices">${holeSets.map((h, i) => ft(paper({ rect: FULL, holes: h, px: 70 }), LETTERS[i])).join("")}</div>`;
}

/* ---------- cube nets ---------- */

function net(cells, labels = [], u = 22) {
  const xs = cells.map((c) => c[0]);
  const ys = cells.map((c) => c[1]);
  const w = (Math.max(...xs) + 1) * u + 4;
  const h = (Math.max(...ys) + 1) * u + 4;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w * 1.5}" height="${h * 1.5}">`;
  cells.forEach(([x, y], i) => {
    s += `<rect x="${x * u + 2}" y="${y * u + 2}" width="${u}" height="${u}" fill="#eaf0ff" stroke="${INK}" stroke-width="1.4"/>`;
    if (labels[i]) s += `<text x="${x * u + 2 + u / 2}" y="${y * u + 2 + u / 2 + 4}" text-anchor="middle" font-family="Segoe UI, Arial" font-weight="700" font-size="11" fill="${INK}">${labels[i]}</text>`;
  });
  return s + "</svg>";
}

function nets(items) {
  return `<div class="arow">${items.map(([svg, label]) => ft(svg, label)).join("")}</div>`;
}

/* ---------- counting figures ---------- */

const countSquareDiagonals = `<svg viewBox="0 0 100 100" width="90" height="90"><rect x="10" y="10" width="80" height="80" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M10 10L90 90M90 10L10 90" stroke="${INK}" stroke-width="2.4"/></svg>`;
const countTriangleCevians = `<svg viewBox="0 0 120 100" width="108" height="90"><path d="M60 8L10 92H110Z" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 8L43.3 92M60 8L76.7 92" stroke="${INK}" stroke-width="2.4"/></svg>`;
const countGrid3 = (() => {
  let s = `<svg viewBox="0 0 100 100" width="90" height="90">`;
  for (let i = 0; i <= 3; i++) {
    const p = 10 + i * (80 / 3);
    s += `<line x1="10" y1="${p}" x2="90" y2="${p}" stroke="${INK}" stroke-width="2.2"/><line x1="${p}" y1="10" x2="${p}" y2="90" stroke="${INK}" stroke-width="2.2"/>`;
  }
  return s + "</svg>";
})();
const countGrid2x3 = (() => {
  let s = `<svg viewBox="0 0 120 84" width="120" height="84">`;
  for (let r = 0; r <= 2; r++) s += `<line x1="10" y1="${10 + r * 32}" x2="106" y2="${10 + r * 32}" stroke="${INK}" stroke-width="2.2"/>`;
  for (let c = 0; c <= 3; c++) s += `<line x1="${10 + c * 32}" y1="10" x2="${10 + c * 32}" y2="74" stroke="${INK}" stroke-width="2.2"/>`;
  return s + "</svg>";
})();

/* ---------- the figures ---------- */

const F = {
  /* Chapter 2: rules */
  demo_rotation: labeled([A(0), A(90), A(180), A(270)], ["0°", "90°", "180°", "270°"]),
  demo_reflection: labeled([{ shape: "flag" }, { shape: "flag", mirror: "h" }, { shape: "flag", mirror: "v" }], ["original", "mirror (left–right)", "water image (up–down)"]),
  demo_movement: labeled([{ corner: 0 }, { corner: 1 }, { corner: 2 }, { corner: 3 }], ["1", "2", "3", "4"]),
  demo_sides: labeled([T(), SQ(), P(5), P(6)], ["3 sides", "4", "5", "6"]),
  demo_dots: labeled([C({ dots: 1 }), C({ dots: 2 }), C({ dots: 3 }), C({ dots: 4 })], ["1 dot", "2", "3", "4"]),
  demo_shading: labeled([C({ fill: "solid" }), C(), C({ fill: "solid" }), C()], ["solid", "empty", "solid", "empty"]),
  demo_size: labeled([C({ size: 10 }), C({ size: 16 }), C({ size: 22 }), C({ size: 28 })], ["", "", "", ""]),
  demo_cycle: labeled([C(), SQ(), T(), C(), SQ()], ["", "", "", "", ""]),
  demo_addition: labeled([L(["v"]), L(["v", "h"]), L(["v", "h", "d1"]), L(["v", "h", "d1", "d2"])], ["+1 line", "", "", ""]),
  demo_overlay_union: equation(L(["v", "d1"]), L(["h", "d1"]), L(["v", "h", "d1"])),
  demo_overlay_xor: equation(L(["v", "d1"]), L(["h", "d1"]), L(["v", "h"])),

  /* Chapter 4: figure series */
  fsx1_q: series([A(0, { corner: 0 }), A(45, { corner: 1 }), A(90, { corner: 2 }), A(135, { corner: 3 })]),
  fsx1_c: choices([A(180, { corner: 3 }), A(135, { corner: 0 }), A(180, { corner: 0 }), A(0, { corner: 0 })]),
  fsx2_q: series([T({ fill: "solid" }), SQ(), P(5, { fill: "solid" }), P(6)]),
  fsx2_c: choices([P(7), P(7, { fill: "solid" }), P(6, { fill: "solid" }), P(8, { fill: "solid" })]),
  fs1_q: series([C({ dots: 5, fill: "solid" }), C({ dots: 4 }), C({ dots: 3, fill: "solid" }), C({ dots: 2 })]),
  fs1_c: choices([C({ dots: 1, fill: "solid" }), C({ dots: 1 }), C({ dots: 0, fill: "solid" }), C({ dots: 2, fill: "solid" })]),
  fs2_q: series([A(0), A(270, { fill: "half" }), A(180, { fill: "solid" }), A(90)]),
  fs2_c: choices([A(180, { fill: "half" }), A(0, { fill: "half" }), A(0, { fill: "solid" }), A(90, { fill: "half" })]),
  fs3_q: series([T({ corner: 0 }), SQ({ corner: 2 }), P(5, { corner: 0 }), P(6, { corner: 2 })]),
  fs3_c: choices([P(7, { corner: 2 }), P(6, { corner: 0 }), P(7, { corner: 1 }), P(7, { corner: 0 })]),
  fs4_q: series([C({ dots: 1 }), T({ dots: 2 }), SQ({ dots: 3 }), C({ dots: 4 })]),
  fs4_c: choices([SQ({ dots: 5 }), T({ dots: 4 }), T({ dots: 5 }), C({ dots: 5 })]),
  fs5_q: series([L(["top"]), L(["top", "right"]), L(["top", "right", "bottom"])]),
  fs5_c: choices([L(["top", "right"]), L(["top", "right", "bottom", "left"]), L(["top", "bottom", "left"]), L(["d1", "d2"])]),

  /* Chapter 5: matrices */
  mx_grid: grid([T({ dots: 1 }), T({ dots: 2 }), T({ dots: 3 }), SQ({ dots: 1 }), SQ({ dots: 2 }), SQ({ dots: 3 }), P(5, { dots: 1 }), P(5, { dots: 2 }), null]),
  mx_c: choices([P(5, { dots: 2 }), P(4, { dots: 3 }), P(5, { dots: 3 }), P(6, { dots: 3 })]),
  m1_grid: grid([P(6), P(6, { fill: "half" }), P(6, { fill: "solid" }), P(6, { fill: "half" }), P(6, { fill: "solid" }), P(6), P(6, { fill: "solid" }), P(6), null]),
  m1_c: choices([P(6, { fill: "solid" }), P(6), P(5, { fill: "half" }), P(6, { fill: "half" })]),
  m2_grid: grid([L(["v"]), L(["h"]), L(["v", "h"]), L(["d1"]), L(["d2"]), L(["d1", "d2"]), L(["top", "bottom"]), L(["left", "right"]), null]),
  m2_c: choices([L(["top", "bottom"]), L(["top", "bottom", "left", "right"]), L(["left", "right"]), L(["top", "left"])]),
  m3_grid: grid([A(0), A(90), A(180), A(90), A(180), A(270), A(180), A(270), null]),
  m3_c: choices([A(90), A(180), A(270), A(0)]),
  m4_grid: grid([C({ dots: 3 }), C({ dots: 2 }), C({ dots: 1 }), SQ({ dots: 3 }), SQ({ dots: 2 }), SQ({ dots: 1 }), T({ dots: 3 }), T({ dots: 2 }), null]),
  m4_c: choices([T({ dots: 1 }), T({ dots: 2 }), SQ({ dots: 1 }), C({ dots: 1 })]),

  /* Chapter 6: odd one out (five figures, A–E) */
  ox_c: choices([SQ({ dots: 4 }), T({ dots: 3 }), P(6, { dots: 5 }), P(5, { dots: 5 }), P(6, { dots: 6 })]),
  o1_c: choices([C({ fill: "solid" }), T(), SQ({ fill: "solid" }), P(5, { fill: "solid" }), P(6, { fill: "solid" })]),
  o2_c: choices([SQ({ dots: 2 }), P(6, { dots: 1 }), SQ({ dots: 1 }), P(6, { dots: 2 }), T({ dots: 2 })]),
  o3_c: choices([A(45), A(135), A(225), A(90), A(315)]),
  o4_c: choices([P(5, { inner: SQ() }), C({ inner: C() }), SQ({ inner: SQ() }), T({ inner: T({ size: 9 }) }), P(6, { inner: P(6) })]),

  /* Chapter 7: analogies */
  anx_q: analogy(A(0), A(90, { fill: "solid" }), A(180)),
  anx_c: choices([A(270), A(270, { fill: "solid" }), A(0, { fill: "solid" }), A(90, { fill: "solid" })]),
  an1_q: analogy(SQ({ dots: 2 }), T({ dots: 4 }), P(6, { dots: 1 })),
  an1_c: choices([P(5, { dots: 1 }), P(6, { dots: 2 }), P(5, { dots: 2 }), SQ({ dots: 2 })]),
  an2_q: analogy(L(["v"]), L(["v", "h"]), L(["d1"])),
  an2_c: choices([L(["d1", "h"]), L(["d2"]), L(["v", "h"]), L(["d1", "d2"])]),
  an3_q: analogy(C({ size: 28, fill: "solid" }), C({ size: 12 }), SQ({ size: 30, fill: "solid" })),
  an3_c: choices([SQ({ size: 14 }), SQ({ size: 14, fill: "solid" }), SQ({ size: 30 }), C({ size: 12 })]),

  /* Chapter 8: sets */
  setx_a: labeled([SQ({ dots: 2 }), C({ dots: 4 }), T({ dots: 2 }), P(6, { dots: 4 })], ["Set A", "", "", ""]),
  setx_b: labeled([SQ({ dots: 1 }), C({ dots: 3 }), P(5, { dots: 1 }), T({ dots: 3 })], ["Set B", "", "", ""]),
  setx_t: labeled([P(5, { dots: 4 }), C({ dots: 5 }), P(6, { dots: 3 })], ["1", "2", "3"]),
  set1_a: labeled([A(0), A(180), A(0, { fill: "solid" }), A(180, { fill: "half" })], ["Set A", "", "", ""]),
  set1_b: labeled([A(90), A(270), A(90, { fill: "solid" }), A(270, { fill: "half" })], ["Set B", "", "", ""]),
  set1_t: labeled([A(0, { fill: "half" }), A(270, { fill: "solid" }), A(45)], ["1", "2", "3"]),

  /* Chapter 9: mental rotation and mirror images */
  rotx_o: labeled([LET("F")], ["original"]),
  rotx_c: choices([LET("F", 0, true), LET("F", 90, true), LET("F", 90), LET("F", 180, true)]),
  mir1_o: labeled([{ shape: "flag" }], ["original"]),
  mir1_c: choices([{ shape: "flag", mirror: "v" }, { shape: "flag", mirror: "h" }, { shape: "flag" }, { shape: "flag", mirror: "h", fill: "none" }]),

  /* Chapter 10: paper folding */
  pfx1_steps: steps(foldV, paper({ rect: RIGHT, faint: FULL, holes: [[70, 30]] })),
  pfx1_c: paperChoices([[[70, 30]], [[30, 30], [70, 30]], [[30, 30], [70, 70]], [[70, 30], [70, 70]]]),
  pfx2_steps: steps(foldV, paper({ rect: RIGHT, faint: FULL, dashes: [[46, 50, 94, 50]], arrow: "M70 30 Q88 50 70 70" }), paper({ rect: QUARTER, faint: FULL, holes: [[70, 70]] })),
  pfx2_c: paperChoices([[[30, 70], [70, 70]], [[70, 30], [70, 70]], [[30, 30], [70, 30], [30, 70], [70, 70]], [[70, 70]]]),
  pf1_steps: steps(foldH, paper({ rect: BOTTOM, faint: FULL, holes: [[30, 70]] })),
  pf1_c: paperChoices([[[30, 30], [30, 70]], [[30, 70], [70, 70]], [[30, 70]], [[70, 30], [70, 70]]]),
  pf2_steps: steps(foldV, paper({ rect: RIGHT, faint: FULL, holes: [[60, 30], [80, 70]] })),
  pf2_c: paperChoices([[[60, 30], [80, 70], [60, 70], [80, 30]], [[20, 70], [40, 30], [60, 30], [80, 70]], [[60, 30], [80, 70]], [[20, 30], [40, 70], [60, 30], [80, 70]]]),

  /* Chapter 11: cube nets and counting */
  nets_valid: nets([
    [net([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]), "folds into a cube"],
    [net([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]]), "folds into a cube"],
    [net([[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]), "folds into a cube"],
  ]),
  nets_invalid: nets([
    [net([[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]]), "no: a 2 × 2 block"],
    [net([[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]]), "no: both flaps on one side"],
    [net([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]]), "no: five in a row"],
  ]),
  net_labeled: nets([[net([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], ["E", "A", "B", "C", "D", "F"]), ""]]),
  net_practice: nets([[net([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]], ["T", "P", "Q", "R", "S", "U"]), ""]]),
  count_figs: `<div class="arow">${ft(countSquareDiagonals, "1")}${ft(countTriangleCevians, "2")}${ft(countGrid3, "3")}${ft(countGrid2x3, "4")}</div>`,

  /* Chapter 13: practice test */
  t1_q: series([T({ dots: 1 }), SQ({ dots: 2 }), P(5, { dots: 3 }), P(6, { dots: 4 })]),
  t1_c: choices([P(7, { dots: 5 }), P(7, { dots: 4 }), P(6, { dots: 5 }), P(8, { dots: 5 })]),
  t2_q: series([A(0, { fill: "solid" }), A(45), A(90, { fill: "solid" }), A(135)]),
  t2_c: choices([A(180), A(180, { fill: "solid" }), A(135, { fill: "solid" }), A(225, { fill: "solid" })]),
  t3_q: series([C({ corner: 0, dots: 4 }), C({ corner: 1, dots: 3 }), C({ corner: 2, dots: 2 }), C({ corner: 3, dots: 1 })]),
  t3_c: choices([C({ corner: 0, dots: 1 }), C({ corner: 1 }), C({ corner: 0 }), C({ corner: 3 })]),
  t4_q: series([T(), SQ({ fill: "half" }), P(5, { fill: "solid" }), T()]),
  t4_c: choices([P(5, { fill: "half" }), SQ({ fill: "solid" }), T({ fill: "half" }), SQ({ fill: "half" })]),
  t5_q: series([L(["v"]), L(["v", "h"]), L(["v", "h", "d1"])]),
  t5_c: choices([L(["v", "h", "d1", "d2"]), L(["v", "h", "d2"]), L(["v", "d1", "d2"]), L(["h", "d1", "d2"])]),
  t6_q: series([C({ size: 10, fill: "solid" }), C({ size: 14 }), C({ size: 18, fill: "solid" }), C({ size: 22 })]),
  t6_c: choices([C({ size: 26 }), C({ size: 26, fill: "solid" }), C({ size: 22, fill: "solid" }), C({ size: 30 })]),
  t7_grid: grid([C(), C({ fill: "half" }), C({ fill: "solid" }), T(), T({ fill: "half" }), T({ fill: "solid" }), SQ(), SQ({ fill: "half" }), null]),
  t7_c: choices([SQ({ fill: "half" }), T({ fill: "solid" }), SQ({ fill: "solid" }), C({ fill: "solid" })]),
  t8_grid: grid([L(["v", "d1"]), L(["h", "d1"]), L(["v", "h"]), L(["top", "v"]), L(["top", "h"]), L(["v", "h"]), L(["d1", "d2"]), L(["d2", "left"]), null]),
  t8_c: choices([L(["d1", "d2", "left"]), L(["d2", "left"]), L(["d1"]), L(["d1", "left"])]),
  t9_grid: grid([A(0, { dots: 1 }), A(90, { dots: 2 }), A(180, { dots: 3 }), A(90, { dots: 1 }), A(180, { dots: 2 }), A(270, { dots: 3 }), A(180, { dots: 1 }), A(270, { dots: 2 }), null]),
  t9_c: choices([A(0, { dots: 3 }), A(270, { dots: 3 }), A(0, { dots: 2 }), A(90, { dots: 3 })]),
  t10_grid: grid([C(), SQ({ fill: "half" }), T({ fill: "solid" }), SQ({ fill: "solid" }), T(), C({ fill: "half" }), T({ fill: "half" }), C({ fill: "solid" }), null]),
  t10_c: choices([SQ({ fill: "half" }), SQ(), C(), T()]),
  t11_c: choices([C({ dots: 2 }), SQ({ dots: 2 }), T({ dots: 2 }), P(5, { dots: 3 }), P(6, { dots: 2 })]),
  t12_c: choices([A(0, { fill: "solid" }), A(90, { fill: "solid" }), A(180, { fill: "solid" }), A(270, { fill: "solid" }), A(45, { fill: "solid" })]),
  t13_c: choices([T({ inner: T({ size: 9 }) }), SQ({ inner: SQ() }), C({ inner: C() }), P(6, { inner: P(5) }), P(5, { inner: P(5) })]),
  t14_c: choices([T({ dots: 3, fill: "solid" }), SQ({ dots: 4 }), P(5, { dots: 4, fill: "solid" }), P(6, { dots: 6, fill: "half" }), P(5, { dots: 5, fill: "solid" })]),
  t15_q: analogy(C({ dots: 1 }), C({ dots: 2, fill: "solid" }), SQ({ dots: 2 })),
  t15_c: choices([SQ({ dots: 4, fill: "solid" }), SQ({ dots: 4 }), SQ({ dots: 2, fill: "solid" }), C({ dots: 4, fill: "solid" })]),
  t16_q: analogy(A(0), A(180), A(90, { fill: "half" })),
  t16_c: choices([A(90, { fill: "half" }), A(270, { fill: "half" }), A(270), A(180, { fill: "half" })]),
  t17_o: labeled([LET("F")], ["original"]),
  t17_c: choices([LET("F", 90), LET("F", 180), LET("F", 0, true), LET("F", 90, true)]),
  t18_o: labeled([LET("R")], ["original"]),
  t18_c: choices([LET("R", 0, true), LET("R", 270), LET("R", 90, true), LET("R", 90)]),
  t19_steps: steps(foldH, paper({ rect: BOTTOM, faint: FULL, dashes: [[50, 46, 50, 94]], arrow: "M30 70 Q50 50 70 70" }), paper({ rect: QUARTER, faint: FULL, holes: [[70, 70]] })),
  t19_c: paperChoices([[[30, 70], [70, 70]], [[30, 30], [70, 30], [30, 70], [70, 70]], [[70, 30], [70, 70]], [[70, 70]]]),
  t20_net: nets([[net([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], ["5", "1", "2", "3", "4", "6"]), ""]]),
};

export default F;
