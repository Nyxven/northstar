import * as React from "react";

/**
 * A small LaTeX renderer for the whiteboard: fractions, powers, indices, roots,
 * Greek letters and common symbols, drawn in the board's handwriting font
 * instead of a typeset maths font. Anything it does not know is shown as text.
 */

type Node =
  | { k: "text"; v: string }
  | { k: "frac"; num: Node[]; den: Node[] }
  | { k: "sup"; v: Node[] }
  | { k: "sub"; v: Node[] }
  | { k: "sqrt"; v: Node[]; index?: Node[] }
  | { k: "over"; v: Node[]; mark: "bar" | "vec" | "hat" };

const SYMBOLS: Record<string, string> = {
  times: "×",
  cdot: "·",
  div: "÷",
  pm: "±",
  mp: "∓",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  approx: "≈",
  equiv: "≡",
  sim: "∼",
  propto: "∝",
  to: "→",
  rightarrow: "→",
  Rightarrow: "⇒",
  leftarrow: "←",
  Leftarrow: "⇐",
  leftrightarrow: "↔",
  Leftrightarrow: "⇔",
  implies: "⇒",
  iff: "⇔",
  infty: "∞",
  degree: "°",
  circ: "°",
  angle: "∠",
  triangle: "△",
  perp: "⊥",
  parallel: "∥",
  therefore: "∴",
  because: "∵",
  in: "∈",
  notin: "∉",
  subset: "⊂",
  subseteq: "⊆",
  cup: "∪",
  cap: "∩",
  emptyset: "∅",
  forall: "∀",
  exists: "∃",
  sum: "Σ",
  prod: "Π",
  int: "∫",
  partial: "∂",
  nabla: "∇",
  ldots: "…",
  dots: "…",
  cdots: "⋯",
  prime: "′",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  varepsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  phi: "φ",
  varphi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Gamma: "Γ",
  Delta: "Δ",
  Theta: "Θ",
  Lambda: "Λ",
  Xi: "Ξ",
  Pi: "Π",
  Sigma: "Σ",
  Phi: "Φ",
  Psi: "Ψ",
  Omega: "Ω",
  "%": "%",
  "$": "$",
  "&": "&",
  "#": "#",
  "{": "{",
  "}": "}",
  "_": "_",
  ",": " ",
  ";": " ",
  ":": " ",
  "!": "",
  " ": " ",
  quad: "  ",
  qquad: "    ",
};

const WORDS = new Set(["sin", "cos", "tan", "sec", "csc", "cot", "log", "ln", "lim", "exp", "max", "min", "arcsin", "arccos", "arctan", "det", "mod"]);
const TEXTUAL = new Set(["text", "mathrm", "textbf", "mathbf", "textit", "mathit", "operatorname", "mbox", "boldsymbol"]);
const IGNORED = new Set(["left", "right", "big", "Big", "bigg", "Bigg", "displaystyle", "limits"]);

class Parser {
  i = 0;
  constructor(private s: string) {}

  parse(stopAt?: string): Node[] {
    const out: Node[] = [];
    while (this.i < this.s.length) {
      const ch = this.s[this.i] as string;
      if (stopAt && ch === stopAt) return out;
      if (ch === "{") {
        this.i++;
        out.push(...this.parse("}"));
        this.i++;
      } else if (ch === "^" || ch === "_") {
        this.i++;
        const arg = this.argument();
        out.push(ch === "^" ? { k: "sup", v: arg } : { k: "sub", v: arg });
      } else if (ch === "\\") {
        out.push(...this.command());
      } else if (ch === "}") {
        this.i++;
      } else {
        this.i++;
        pushText(out, ch === "*" ? "×" : ch === "-" ? "−" : ch);
      }
    }
    return out;
  }

  /** One argument: a {group}, a command, or a single character. */
  argument(): Node[] {
    while (this.s[this.i] === " ") this.i++;
    const ch = this.s[this.i];
    if (ch === undefined) return [];
    if (ch === "{") {
      this.i++;
      const inner = this.parse("}");
      this.i++;
      return inner;
    }
    if (ch === "\\") return this.command();
    this.i++;
    return [{ k: "text", v: ch }];
  }

  command(): Node[] {
    this.i++;
    const rest = this.s.slice(this.i);
    const name = /^[a-zA-Z]+/.exec(rest)?.[0] ?? rest[0] ?? "";
    this.i += name.length;
    if (name === "frac" || name === "dfrac" || name === "tfrac") return [{ k: "frac", num: this.argument(), den: this.argument() }];
    if (name === "sqrt") {
      let index: Node[] | undefined;
      if (this.s[this.i] === "[") {
        const close = this.s.indexOf("]", this.i);
        index = new Parser(this.s.slice(this.i + 1, close)).parse();
        this.i = close + 1;
      }
      return [{ k: "sqrt", v: this.argument(), index }];
    }
    if (name === "overline" || name === "bar") return [{ k: "over", v: this.argument(), mark: "bar" }];
    if (name === "vec" || name === "overrightarrow") return [{ k: "over", v: this.argument(), mark: "vec" }];
    if (name === "hat") return [{ k: "over", v: this.argument(), mark: "hat" }];
    if (TEXTUAL.has(name)) {
      while (this.s[this.i] === " ") this.i++;
      if (this.s[this.i] !== "{") return [];
      const close = this.matching(this.i);
      const text = this.s.slice(this.i + 1, close);
      this.i = close + 1;
      return [{ k: "text", v: text }];
    }
    if (IGNORED.has(name)) return [];
    if (WORDS.has(name)) return [{ k: "text", v: `${name} ` }];
    if (name in SYMBOLS) return [{ k: "text", v: SYMBOLS[name] as string }];
    return [{ k: "text", v: name }];
  }

  matching(open: number) {
    let depth = 0;
    for (let j = open; j < this.s.length; j++) {
      if (this.s[j] === "{") depth++;
      else if (this.s[j] === "}" && --depth === 0) return j;
    }
    return this.s.length;
  }
}

function pushText(out: Node[], v: string) {
  const last = out[out.length - 1];
  if (last?.k === "text") last.v += v;
  else out.push({ k: "text", v });
}

function render(nodes: Node[], key = "m"): React.ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}.${i}`;
    switch (n.k) {
      case "text":
        return <React.Fragment key={k}>{n.v.replace(/ {2,}/g, (m) => " ".repeat(m.length))}</React.Fragment>;
      case "frac":
        return (
          <span key={k} className="wb-frac">
            <span className="wb-num">{render(n.num, k)}</span>
            <span className="wb-den">{render(n.den, k)}</span>
          </span>
        );
      case "sup":
        return <sup key={k} className="wb-sup">{render(n.v, k)}</sup>;
      case "sub":
        return <sub key={k} className="wb-sub">{render(n.v, k)}</sub>;
      case "sqrt":
        return (
          <span key={k} className="wb-sqrt">
            {n.index ? <sup className="wb-sup">{render(n.index, k)}</sup> : null}
            <span className="wb-radical">√</span>
            <span className="wb-radicand">{render(n.v, k)}</span>
          </span>
        );
      case "over":
        return (
          <span key={k} className={n.mark === "bar" ? "wb-bar" : "wb-accent"} data-mark={n.mark === "vec" ? "→" : n.mark === "hat" ? "^" : undefined}>
            {render(n.v, k)}
          </span>
        );
    }
  });
}

export function MathTex({ tex, className }: { tex: string; className?: string }) {
  const nodes = React.useMemo(() => new Parser(tex.replace(/^\$+|\$+$/g, "")).parse(), [tex]);
  return <span className={className ? `wb-math ${className}` : "wb-math"}>{render(nodes)}</span>;
}

/** Text with inline maths between $...$. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("$") && part.endsWith("$") && part.length > 2 ? <MathTex key={i} tex={part.slice(1, -1)} /> : <React.Fragment key={i}>{part}</React.Fragment>,
      )}
    </>
  );
}
