/**
 * Builds the subject reviewers: Markdown in src/<subject>/ → HTML → PDF
 * (Edge or Chrome, headless) → public/reviewers/<subject>.pdf.
 *
 *   node build.mjs              build every subject that has a src folder
 *   node build.mjs mathematics  build one
 *
 * Two print passes: the first finds the page each chapter starts on (from
 * hidden markers), the second fills the contents page numbers. pdf_tools.py
 * (pypdf) reads the markers and adds bookmarks and metadata.
 *
 * Markdown conventions: "# Part title" starts a part, "## Chapter" a chapter,
 * "### Section" a numbered section. Math goes in $…$ or $$…$$ (KaTeX).
 * Boxes are <div class="box key|example|tip|warn|wrong|try"> with a blank
 * line after the opening tag and before </div>.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Marked } from "marked";
import markedKatex from "marked-katex-extension";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "reviewers");
const buildDir = join(here, "build");

export const SUBJECTS = [
  {
    slug: "mathematics",
    title: "Mathematics",
    subtitle: "From counting and fractions to algebra, geometry, trigonometry, statistics and probability, explained from zero, with worked examples and practice.",
  },
  {
    slug: "science",
    title: "Science",
    subtitle: "The scientific method, Earth and space, biology, chemistry and physics, built up from everyday ideas, with formulas, worked problems and practice.",
  },
  {
    slug: "english",
    title: "English",
    subtitle: "Parts of speech, sentences, agreement, error identification, punctuation, spelling and vocabulary, plus a Filipino grammar section for the language test.",
  },
  {
    slug: "reading-comprehension",
    title: "Reading Comprehension",
    subtitle: "How to read a passage and answer every kind of question: main idea, inference, tone, figurative language, poetry, stories, essays, Filipino texts and graphs.",
  },
  {
    slug: "abstract-reasoning",
    title: "Abstract Reasoning",
    subtitle: "Figure series, matrices, odd one out, analogies, mental rotation, paper folding, cube nets and number and letter series, with a step-by-step method.",
  },
  {
    slug: "logical-reasoning",
    title: "Logical Reasoning",
    subtitle: "Statements and conditionals, syllogisms, fallacies, analogies, coding, blood relations, directions, arrangements, clocks and calendars, and data sufficiency.",
  },
];

const EDITION = "December 2026 edition";

function findBrowser() {
  const candidates = [
    process.env.REVIEWER_BROWSER,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("No Edge or Chrome found. Set REVIEWER_BROWSER to its path.");
  return found;
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function stripTags(s) {
  return s
    .replace(/<span class="katex[\s\S]*?<\/span><\/span><\/span>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function renderBody(markdown) {
  const toc = [];
  let part = 0;
  let chapter = 0;
  let section = 0;
  const marked = new Marked({ gfm: true });
  marked.use(markedKatex({ throwOnError: false, output: "html", nonStandard: true }));
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth === 1) {
          part++;
          const id = `part-${part}`;
          toc.push({ depth: 1, id, label: `Part ${part}`, html: inner, text: stripTags(inner) });
          return `<h1 id="${id}"><span class="part-label">Part ${part}</span>${inner}<span class="mk">QQMK${id}QQ</span></h1>\n`;
        }
        if (depth === 2) {
          chapter++;
          section = 0;
          const id = `ch-${chapter}`;
          toc.push({ depth: 2, id, label: String(chapter), html: inner, text: stripTags(inner) });
          return `<h2 id="${id}"><span class="num">${chapter}</span>${inner}<span class="mk">QQMK${id}QQ</span></h2>\n`;
        }
        if (depth === 3) {
          section++;
          return `<h3 id="s-${chapter}-${section}"><span class="num">${chapter}.${section}</span>${inner}</h3>\n`;
        }
        return `<h${depth}>${inner}</h${depth}>\n`;
      },
    },
  });
  const html = marked.parse(markdown);
  return { html, toc };
}

const STAR = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="rgba(255,255,255,0.14)"/><path d="M16 5l2.6 7.9L27 16l-8.4 3.1L16 27l-2.6-7.9L5 16l8.4-3.1z" fill="#fff"/></svg>`;

function starfield() {
  /* Deterministic so both passes render the same page. */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dots = Array.from({ length: 70 }, () => {
    const x = (rnd() * 816).toFixed(1);
    const y = (rnd() * 1056).toFixed(1);
    const r = (rnd() * 1.4 + 0.3).toFixed(2);
    const o = (rnd() * 0.5 + 0.15).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`;
  }).join("");
  return `<svg class="stars" viewBox="0 0 816 1056" preserveAspectRatio="none">${dots}<path d="M690 120l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" fill="#fff" opacity="0.8"/></svg>`;
}

function renderIntro(subject) {
  const path = join(here, "src", subject.slug, "intro.md");
  if (!existsSync(path)) return "";
  const marked = new Marked({ gfm: true });
  marked.use(markedKatex({ throwOnError: false, output: "html", nonStandard: true }));
  return `<div class="howto">${marked.parse(readFileSync(path, "utf8"))}</div>`;
}

function page(subject, body, toc, pages) {
  const katexCss = pathToFileURL(join(here, "node_modules", "katex", "dist", "katex.min.css")).href;
  const css = readFileSync(join(here, "style.css"), "utf8").replace('var(--running-title, "Northstar Reviewer")', JSON.stringify(`${subject.title} Reviewer`));
  const parts = toc.filter((t) => t.depth === 1);
  const pg = (id) => (pages && pages[id] ? String(pages[id]) : "00");
  const tocRows = toc
    .map((t) =>
      t.depth === 1
        ? `<div class="row part"><a href="#${t.id}">${t.label}: ${t.html}</a><span class="dots"></span><span class="pg">${pg(t.id)}</span></div>`
        : `<div class="row ch"><span class="n">${t.label}</span><a href="#${t.id}">${t.html}</a><span class="dots"></span><span class="pg">${pg(t.id)}</span></div>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(subject.title)} Reviewer · Northstar</title>
<link rel="stylesheet" href="${katexCss}">
<style>${css}</style>
</head><body>
<section class="cover">
  ${starfield()}
  <div class="inner">
    <div class="brand">${STAR}<span>Northstar</span></div>
    <div class="kicker">Complete reviewer</div>
    <h1 class="title">${escapeHtml(subject.title)}</h1>
    <div class="subtitle">${escapeHtml(subject.subtitle)}</div>
    <div class="parts">${parts.map((p) => `<div><b>${p.label}</b>${p.html}</div>`).join("")}</div>
  </div>
  <div class="foot"><span>For UPCAT and college entrance tests · Learn it from the start</span><span>${EDITION}</span></div>
</section>
<section class="toc">
<h1>Contents</h1>
${tocRows}
${renderIntro(subject)}
</section>
<main>
${body}
</main>
</body></html>`;
}

function print(browser, htmlPath, pdfPath) {
  const profile = join(tmpdir(), "northstar-reviewer-profile");
  mkdirSync(profile, { recursive: true });
  if (existsSync(pdfPath)) rmSync(pdfPath);
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      `--user-data-dir=${profile}`,
      "--no-pdf-header-footer",
      "--run-all-compositor-stages-before-draw",
      "--virtual-time-budget=20000",
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: "pipe", timeout: 240_000 },
  );
  if (!existsSync(pdfPath)) throw new Error(`Printing failed for ${htmlPath}`);
}

function python(args) {
  return execFileSync("python", [join(here, "pdf_tools.py"), ...args], { encoding: "utf8", timeout: 240_000 });
}

async function loadFigures(srcDir) {
  /* Optional src/<subject>/figures.mjs: `export default { name: "<div…>" }`, used as <!--fig:name--> in the Markdown. */
  const path = join(srcDir, "figures.mjs");
  if (!existsSync(path)) return {};
  const mod = await import(pathToFileURL(path).href);
  return mod.default ?? {};
}

async function build(subject, browser) {
  const srcDir = join(here, "src", subject.slug);
  const files = readdirSync(srcDir).filter((f) => f.endsWith(".md") && f !== "intro.md").sort();
  const figures = await loadFigures(srcDir);
  const markdown = files
    .map((f) => readFileSync(join(srcDir, f), "utf8"))
    .join("\n\n")
    .replace(/<!--fig:([\w-]+)-->/g, (_, name) => {
      if (!figures[name]) throw new Error(`Missing figure "${name}" in ${subject.slug}`);
      return figures[name];
    });
  const { html: body, toc } = renderBody(markdown);
  mkdirSync(buildDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  const htmlPath = join(buildDir, `${subject.slug}.html`);
  const pass = (n) => join(buildDir, `${subject.slug}.pass${n}.pdf`);

  writeFileSync(htmlPath, page(subject, body, toc, null));
  print(browser, htmlPath, pass(1));
  let pages = JSON.parse(python(["pages", pass(1)]));
  writeFileSync(htmlPath, page(subject, body, toc, pages));
  print(browser, htmlPath, pass(2));
  const check = JSON.parse(python(["pages", pass(2)]));
  const moved = toc.filter((t) => check[t.id] !== pages[t.id]);
  if (moved.length) {
    /* The filled-in numbers shifted the layout; one more pass settles it. */
    pages = check;
    writeFileSync(htmlPath, page(subject, body, toc, pages));
    print(browser, htmlPath, pass(2));
  }
  const missing = toc.filter((t) => !pages[t.id]).map((t) => t.id);
  if (missing.length) console.warn(`  ${subject.slug}: no page found for ${missing.join(", ")}`);
  const outline = toc.map((t) => ({ depth: t.depth, title: t.depth === 1 ? `${t.label}: ${t.text}` : `${t.label}. ${t.text}`, page: pages[t.id] ?? 1 }));
  const outlinePath = join(buildDir, `${subject.slug}.outline.json`);
  writeFileSync(outlinePath, JSON.stringify(outline));
  const finalPath = join(outDir, `${subject.slug}.pdf`);
  const info = python(["finish", pass(2), finalPath, outlinePath, `${subject.title} Reviewer`, subject.subtitle]);
  console.log(`  ${subject.slug}: ${info.trim()}`);
}

/** What the app lists on /review: every finished PDF with its page count and size. */
function writeManifest() {
  const reviewers = SUBJECTS.filter((s) => existsSync(join(outDir, `${s.slug}.pdf`))).map((s) => {
    const file = join(outDir, `${s.slug}.pdf`);
    return { slug: s.slug, title: s.title, subtitle: s.subtitle, pages: Number(python(["count", file]).trim()), bytes: statSync(file).size };
  });
  writeFileSync(join(here, "..", "lib", "reviewers.json"), `${JSON.stringify({ edition: EDITION, reviewers }, null, 2)}\n`);
  console.log(`Listed ${reviewers.length} reviewers in lib/reviewers.json`);
}

/* node build.mjs [slug …] builds the named subjects (all by default); node build.mjs --manifest only refreshes the list. */
const wanted = process.argv.slice(2);
if (!wanted.includes("--manifest")) {
  const browser = findBrowser();
  for (const subject of SUBJECTS) {
    if (wanted.length && !wanted.includes(subject.slug)) continue;
    if (!existsSync(join(here, "src", subject.slug))) continue;
    console.log(`Building ${subject.title}…`);
    await build(subject, browser);
  }
}
writeManifest();
