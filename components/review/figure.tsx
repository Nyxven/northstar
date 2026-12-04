import * as React from "react";
import type { Figure } from "@/lib/abstract-reasoning";
import { cn } from "@/lib/utils";

const CORNERS: [number, number][] = [
  [13, 13],
  [87, 13],
  [87, 87],
  [13, 87],
];

function polygon(sides: number, r: number, cx = 50, cy = 47) {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

/** One abstract reasoning figure, drawn in the current text colour so it works in light and dark. */
export function FigureTile({ figure, className, label }: { figure: Figure; className?: string; label?: string }) {
  const id = React.useId().replace(/:/g, "");
  const fill = figure.fill === "solid" ? "currentColor" : figure.fill === "half" ? `url(#half-${id})` : "none";
  const dots = Array.from({ length: figure.dots }, (_, i) => 50 + (i - (figure.dots - 1) / 2) * 9);
  return (
    <svg viewBox="0 0 100 100" className={cn("block", className)} role="img" aria-label={label ?? "Figure"}>
      <defs>
        <linearGradient id={`half-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="50%" stopColor="currentColor" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {figure.glyph === "arrow" ? (
        <g transform={`rotate(${figure.rot} 50 47)`}>
          <path d="M50 20 L68 42 L57 42 L57 72 L43 72 L43 42 L32 42 Z" fill={fill} stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      ) : (
        <polygon points={polygon(figure.sides, 25)} fill={fill} stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {dots.map((x, i) => (
        <circle key={i} cx={x} cy={86} r={3.3} fill="currentColor" />
      ))}
      {figure.corner !== null ? (
        <rect x={(CORNERS[figure.corner]?.[0] ?? 13) - 5} y={(CORNERS[figure.corner]?.[1] ?? 13) - 5} width="10" height="10" rx="1.5" fill="currentColor" />
      ) : null}
    </svg>
  );
}
