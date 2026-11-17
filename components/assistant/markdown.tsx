"use client";

import * as React from "react";
import { AlertTriangle, Check, Copy, Info, Lightbulb, PenLine, Sparkles, type LucideIcon } from "lucide-react";
import { cn, safeHttpUrl } from "@/lib/utils";

/**
 * A small, safe Markdown renderer for assistant replies. It builds React
 * elements directly (never innerHTML), so model output cannot inject markup.
 *
 * Supports: headings, paragraphs, bullet and numbered lists (one level of
 * nesting), code blocks with a copy button, tables, dividers, quotes and
 * callouts ("> **Tip:** ..."), standalone formulas (a line that is only
 * `inline code`), and inline code, bold, italic and links. It copes with
 * half-finished Markdown while an answer is still streaming in.
 */

function inline(text: string, keyBase: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyBase}-${i++}`;
    if (token.startsWith("`")) nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    else if (token.startsWith("**") || token.startsWith("__")) nodes.push(<strong key={key}>{inline(token.slice(2, -2), key)}</strong>);
    else if (token.startsWith("[")) {
      const label = token.slice(1, token.indexOf("]"));
      const url = safeHttpUrl(token.slice(token.indexOf("(") + 1, -1));
      nodes.push(
        url ? (
          <a key={key} href={url} target="_blank" rel="noopener noreferrer nofollow">
            {label}
          </a>
        ) : (
          label
        ),
      );
    } else nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* Clipboard blocked: nothing useful to do. */
        }
      }}
      className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-faint transition-colors hover:bg-hover hover:text-fg", className)}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}

const CALLOUTS: { match: RegExp; tone: string; icon: LucideIcon; label: string }[] = [
  { match: /^(tip|pro tip|shortcut|hint)\b/i, tone: "tip", icon: Lightbulb, label: "Tip" },
  { match: /^(warning|careful|caution|common mistake|watch out|important)\b/i, tone: "warn", icon: AlertTriangle, label: "Watch out" },
  { match: /^(example|try it|practice|quick check|your turn)\b/i, tone: "example", icon: PenLine, label: "Try it" },
  { match: /^(remember|key idea|in short|summary|tl;dr)\b/i, tone: "key", icon: Sparkles, label: "Remember" },
  { match: /^(note|fyi|info)\b/i, tone: "note", icon: Info, label: "Note" },
];

function Callout({ lines, keyBase }: { lines: string[]; keyBase: string }) {
  const first = lines[0] ?? "";
  /* "**Tip:** text", "Tip: text" or "💡 **Tip** — text" all count. */
  const labelMatch = /^\s*(?:\p{Extended_Pictographic}️?\s*)?(?:\*\*|__)?([^*_:\n]{2,24}?)(?:\*\*|__)?\s*[:—-]\s*(?:\*\*|__)?\s*/u.exec(first);
  const kind = labelMatch ? CALLOUTS.find((c) => c.match.test((labelMatch[1] ?? "").trim())) : undefined;
  const body = kind && labelMatch ? [first.slice(labelMatch[0].length), ...lines.slice(1)] : lines;
  const tone = kind?.tone ?? "quote";
  const Icon = kind?.icon;
  return (
    <div className={cn("callout", `callout-${tone}`)}>
      {Icon ? (
        <p className="callout-label">
          <Icon className="size-3.5" />
          {(labelMatch?.[1] ?? kind.label).trim()}
        </p>
      ) : null}
      <div className="callout-body">
        <Markdown text={body.join("\n")} nested keyBase={keyBase} />
      </div>
    </div>
  );
}

function Table({ rows, keyBase }: { rows: string[]; keyBase: string }) {
  const cells = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
  const [head, , ...body] = rows;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {cells(head ?? "").map((c, i) => (
              <th key={i}>{inline(c, `${keyBase}-h${i}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {cells(row).map((c, i) => (
                <td key={i}>{inline(c, `${keyBase}-${r}-${i}`)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const LIST_ITEM = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function startsBlock(line: string, next: string | undefined) {
  return (
    /^(#{1,4}\s|```|>|\s*([-*•]|\d+[.)])\s)/.test(line) ||
    /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line) ||
    (line.includes("|") && next !== undefined && TABLE_SEPARATOR.test(next))
  );
}

export function Markdown({
  text,
  nested = false,
  streaming = false,
  keyBase = "m",
}: {
  text: string;
  nested?: boolean;
  streaming?: boolean;
  keyBase?: string;
}) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let n = 0;
  const key = () => `${keyBase}-${n++}`;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (line.trim().startsWith("```")) {
      const language = line.trim().slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) code.push(lines[i++] ?? "");
      i++;
      const source = code.join("\n");
      blocks.push(
        <div key={key()} className="code-block">
          <div className="code-head">
            <span>{language || "code"}</span>
            <CopyButton text={source} />
          </div>
          <pre>
            <code>{source}</code>
          </pre>
        </div>,
      );
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={key()} />);
      i++;
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const k = key();
      const content = inline((heading[2] ?? "").replace(/\s*#+\s*$/, ""), k);
      blocks.push((heading[1]?.length ?? 1) <= 2 ? <h2 key={k}>{content}</h2> : <h3 key={k}>{content}</h3>);
      i++;
      continue;
    }

    if (line.trimStart().startsWith(">")) {
      const quoted: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trimStart().startsWith(">")) {
        quoted.push((lines[i] ?? "").trimStart().replace(/^>\s?/, ""));
        i++;
      }
      const k = key();
      blocks.push(<Callout key={k} lines={quoted} keyBase={k} />);
      continue;
    }

    if (line.includes("|") && TABLE_SEPARATOR.test(lines[i + 1] ?? "")) {
      const rows: string[] = [];
      while (i < lines.length && (lines[i] ?? "").includes("|")) rows.push(lines[i++] ?? "");
      const k = key();
      blocks.push(<Table key={k} rows={rows} keyBase={k} />);
      continue;
    }

    const item = LIST_ITEM.exec(line);
    if (item) {
      const ordered = /\d/.test(item[2] ?? "");
      const baseIndent = (item[1] ?? "").length;
      const entries: { text: string; children: string[] }[] = [];
      while (i < lines.length) {
        const current = lines[i] ?? "";
        const m = LIST_ITEM.exec(current);
        if (m && (m[1] ?? "").length <= baseIndent + 1) {
          entries.push({ text: m[3] ?? "", children: [] });
          i++;
        } else if (entries.length && (m || /^\s{2,}\S/.test(current))) {
          /* Indented bullet or continuation line: belongs to the previous item. */
          entries[entries.length - 1]!.children.push(current.replace(/^\s{2,4}/, ""));
          i++;
        } else break;
      }
      const k = key();
      const children = entries.map((e, idx) => (
        <li key={idx}>
          {inline(e.text, `${k}-${idx}`)}
          {e.children.length ? <Markdown text={e.children.join("\n")} nested keyBase={`${k}-${idx}c`} /> : null}
        </li>
      ));
      blocks.push(ordered ? <ol key={k}>{children}</ol> : <ul key={k}>{children}</ul>);
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    /* A line that is only `inline code` is shown as a formula card. */
    const formula = /^\s*`([^`]+)`\s*$/.exec(line);
    if (formula) {
      blocks.push(
        <p key={key()} className="formula">
          {formula[1]}
        </p>,
      );
      i++;
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && (lines[i] ?? "").trim() && !startsBlock(lines[i] ?? "", lines[i + 1])) {
      paragraph.push(lines[i] ?? "");
      i++;
    }
    if (!paragraph.length) {
      /* Safety net: never loop on a line no rule consumed. */
      paragraph.push(line);
      i++;
    }
    const k = key();
    blocks.push(<p key={k}>{inline(paragraph.join(" "), k)}</p>);
  }

  return nested ? <>{blocks}</> : <div className={cn("prose-chat", streaming && "is-streaming")}>{blocks}</div>;
}
