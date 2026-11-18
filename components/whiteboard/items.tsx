import * as React from "react";
import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Clock,
  Code,
  Coins,
  Dna,
  Droplet,
  Flame,
  FlaskConical,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  Leaf,
  Lightbulb,
  Magnet,
  Microscope,
  Mountain,
  Music,
  PenLine,
  Rocket,
  Ruler,
  Scale,
  Sigma,
  Sun,
  Target,
  TrendingUp,
  Triangle,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BoardItem } from "@/lib/whiteboard";
import { MathTex, RichText } from "./math";

const ICONS: Record<string, LucideIcon> = {
  flask: FlaskConical,
  atom: Atom,
  dna: Dna,
  leaf: Leaf,
  globe: Globe,
  calculator: Calculator,
  ruler: Ruler,
  triangle: Triangle,
  sigma: Sigma,
  chart: TrendingUp,
  lightbulb: Lightbulb,
  book: BookOpen,
  magnet: Magnet,
  bolt: Zap,
  sun: Sun,
  heart: HeartPulse,
  brain: Brain,
  microscope: Microscope,
  scale: Scale,
  clock: Clock,
  coins: Coins,
  landmark: Landmark,
  language: Languages,
  music: Music,
  code: Code,
  rocket: Rocket,
  droplet: Droplet,
  flame: Flame,
  mountain: Mountain,
  target: Target,
  pencil: PenLine,
};

/** Roughly how long the pen takes to write an item, in milliseconds. */
export function writeDuration(item: BoardItem) {
  const clamp = (ms: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, ms));
  switch (item.t) {
    case "heading":
      return clamp(item.text.length * 55, 700, 2400);
    case "math":
      return clamp(item.tex.length * 38, 700, 2800);
    case "list":
      return clamp(item.items.join("").length * 32, 900, 4200);
    case "table":
      return clamp(item.rows.length * 650, 900, 4500);
    case "icon":
      return 700;
    case "answer":
      return clamp(item.text.length * 45, 700, 1800) + 800;
    default:
      return clamp(item.text.length * 36, 500, 3400);
  }
}

export type ItemState = "writing" | "done";

/** One thing on the board. While "writing" it reveals at pen speed; "done" shows it at once. */
export function BoardItemView({ item, state, duration }: { item: BoardItem; state: ItemState; duration: number }) {
  const writing = state === "writing";
  const style = writing ? ({ "--wb-dur": `${duration}ms` } as React.CSSProperties) : undefined;
  const write = writing ? "wb-write" : undefined;

  switch (item.t) {
    case "heading":
      return (
        <div>
          <h2 className="wb-heading">
            <span className={cn("inline-block", write)} style={style}>
              <RichText text={item.text} />
            </span>
            <svg className="wb-underline" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M2 7 C 60 3, 120 10, 180 6 S 270 4, 298 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength={1}
                className={cn("wb-draw", !writing && "is-done")}
                style={writing ? ({ "--wb-delay": `${duration * 0.8}ms`, "--wb-draw": "600ms" } as React.CSSProperties) : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </h2>
        </div>
      );
    case "label":
      return (
        <p className={cn("wb-label", write)} style={style}>
          <RichText text={item.text} />
        </p>
      );
    case "math":
      return (
        <p className={cn("wb-line", write)} style={style}>
          <MathTex tex={item.tex} />
        </p>
      );
    case "list":
      return (
        <ul className="wb-list">
          {item.items.map((entry, i) => (
            <li
              key={i}
              className={write}
              style={
                writing
                  ? ({ "--wb-dur": `${duration / item.items.length}ms`, animationDelay: `${(duration / item.items.length) * i}ms` } as React.CSSProperties)
                  : undefined
              }
            >
              <span>
                <RichText text={entry} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="max-w-full overflow-x-auto">
          <table className="wb-table">
            <tbody>
              {item.rows.map((row, i) => (
                <tr
                  key={i}
                  className={write}
                  style={
                    writing
                      ? ({ "--wb-dur": `${duration / item.rows.length}ms`, animationDelay: `${(duration / item.rows.length) * i}ms` } as React.CSSProperties)
                      : undefined
                  }
                >
                  {row.map((cell, j) => (
                    <td key={j}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "icon": {
      const Icon = ICONS[item.name] ?? Lightbulb;
      return (
        <span className={cn("wb-icon", writing && "animate-pop")} aria-hidden="true">
          <Icon />
        </span>
      );
    }
    case "answer":
      return (
        <div>
          <div className="wb-answer">
            <span className={cn("relative inline-block", write)} style={writing ? ({ "--wb-dur": `${duration - 800}ms` } as React.CSSProperties) : undefined}>
              <RichText text={item.text} />
            </span>
            <svg className="wb-circle" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M108 6 C 168 4, 197 22, 195 41 C 193 63, 150 76, 98 75 C 44 74, 5 62, 5 41 C 5 20, 46 7, 96 6 C 120 5, 140 9, 152 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={1}
                className={cn("wb-draw", !writing && "is-done")}
                style={writing ? ({ "--wb-delay": `${duration - 800}ms`, "--wb-draw": "800ms" } as React.CSSProperties) : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      );
    case "note":
      return (
        <div>
          <p className={cn("wb-note", write)} style={style}>
            <RichText text={item.text} />
          </p>
        </div>
      );
    default:
      return (
        <p className={cn("wb-text", write)} style={style}>
          <RichText text={item.text} />
        </p>
      );
  }
}
