import { cn } from "@/lib/utils";

/**
 * Lumi, Northstar's mascot: a small, plump star spirit (an original character).
 * Pure SVG, so it is crisp at any size and themable. Animations (a gentle float
 * and an occasional blink) are CSS classes in globals.css and switch off under
 * prefers-reduced-motion.
 */
export type MascotMood = "idle" | "thinking" | "happy" | "oops";

export const MASCOT_NAME = "Lumi";

const BODY = "M60 12 Q72 52 110 66 Q72 80 60 114 Q48 80 10 66 Q48 52 60 12 Z";

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === "happy") {
    return (
      <g fill="none" stroke="#2a2340" strokeWidth="4" strokeLinecap="round">
        <path d="M41.5 66 Q48 58 54.5 66" />
        <path d="M65.5 66 Q72 58 78.5 66" />
      </g>
    );
  }
  const look = mood === "thinking" ? { x: 2.2, y: -2.6 } : { x: 0, y: 0 };
  return (
    <g className="mascot-blink">
      {[48, 72].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={65} rx={6.4} ry={7.8} fill="#2a2340" />
          <circle cx={cx + 2 + look.x} cy={62 + look.y} r={2.3} fill="#ffffff" />
          <circle cx={cx - 2 + look.x * 0.5} cy={68 + look.y * 0.5} r={1} fill="#ffffff" opacity={0.7} />
        </g>
      ))}
    </g>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case "happy":
      return <path d="M52 76 Q60 87 68 76 Z" fill="#7a3446" stroke="#2a2340" strokeWidth="2.5" strokeLinejoin="round" />;
    case "thinking":
      return <ellipse cx="64" cy="79" rx="3" ry="3.4" fill="#2a2340" />;
    case "oops":
      return <path d="M52 80 Q56 76 60 80 Q64 84 68 80" fill="none" stroke="#2a2340" strokeWidth="3" strokeLinecap="round" />;
    default:
      return <path d="M53 76 Q60 83 67 76" fill="none" stroke="#2a2340" strokeWidth="3.2" strokeLinecap="round" />;
  }
}

export function Mascot({
  mood = "idle",
  className,
  animated = true,
  title,
}: {
  mood?: MascotMood;
  className?: string;
  animated?: boolean;
  title?: string;
}) {
  const id = `lumi-${mood}`;
  return (
    <svg
      viewBox="0 0 120 120"
      width={200}
      height={200}
      className={cn("size-12 overflow-visible", animated && "mascot-float", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1bf" />
          <stop offset="0.55" stopColor="#ffd77a" />
          <stop offset="1" stopColor="#ffbb4d" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="64" r="58" fill={`url(#${id}-glow)`} />
      {/* Outline, then body: the thick round-joined strokes give the star its soft, plump points. */}
      <path d={BODY} fill="#e39a33" stroke="#e39a33" strokeWidth="17" strokeLinejoin="round" />
      <path d={BODY} fill={`url(#${id}-body)`} stroke={`url(#${id}-body)`} strokeWidth="12" strokeLinejoin="round" />
      <path d="M44 34 Q52 26 58 24" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />

      <ellipse cx="37" cy="76" rx="6" ry="3.6" fill="#ff8f8f" opacity="0.5" />
      <ellipse cx="83" cy="76" rx="6" ry="3.6" fill="#ff8f8f" opacity="0.5" />
      {Eyes({ mood })}
      {Mouth({ mood })}

      {mood === "oops" ? (
        <g>
          <path d="M41 55 L52 51" stroke="#2a2340" strokeWidth="3" strokeLinecap="round" />
          <path d="M79 55 L68 51" stroke="#2a2340" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 40 Q97 48 92 52 Q87 48 92 40 Z" fill="#9cc8ff" />
        </g>
      ) : null}
      {mood === "thinking" ? (
        <g fill="#ffe28a" className="mascot-twinkle">
          <path d="M98 22 L100 28 L106 30 L100 32 L98 38 L96 32 L90 30 L96 28 Z" />
          <circle cx="108" cy="44" r="2.2" />
        </g>
      ) : null}
      {mood === "happy" ? (
        <g fill="#ffe28a" className="mascot-twinkle">
          <path d="M18 26 L19.6 31 L24.6 32.6 L19.6 34.2 L18 39 L16.4 34.2 L11.4 32.6 L16.4 31 Z" />
          <path d="M102 24 L103.4 28.4 L107.8 29.8 L103.4 31.2 L102 35.6 L100.6 31.2 L96.2 29.8 L100.6 28.4 Z" />
        </g>
      ) : null}
    </svg>
  );
}
