import { ImageResponse } from "next/og";

/** The Northstar mark: an eight-point north star with a long north ray (64-unit viewBox). */
export const ICON_STAR_PATH = "M32 6.5 L34.3 27.96 L40.49 25.01 L37.54 31.2 L54.5 33.5 L37.54 35.8 L40.49 41.99 L34.3 39.04 L32 57.5 L29.7 39.04 L23.51 41.99 L26.46 35.8 L9.5 33.5 L26.46 31.2 L23.51 25.01 L29.7 27.96Z";

/**
 * Renders the Northstar app icon as a PNG at any size: a glowing north star on a
 * night-sky gradient. `maskable` adds the safe-zone padding Android uses when it
 * crops icons into circles or squircles.
 */
export function brandIcon(size: number, options: { maskable?: boolean; rounded?: boolean } = {}) {
  const starScale = options.maskable ? 0.62 : 0.86;
  const star = Math.round(size * starScale);
  const radius = options.rounded ? size * 0.22 : 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(165deg, #22408a 0%, #0a1430 100%)",
          borderRadius: radius,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: star,
            height: star,
            borderRadius: star,
            background: "radial-gradient(circle, rgba(156,192,255,0.5) 0%, rgba(156,192,255,0) 70%)",
          }}
        />
        <svg width={star} height={star} viewBox="0 0 64 64" style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="star" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffe7a8" />
            </linearGradient>
          </defs>
          <circle cx="13" cy="13" r="1.1" fill="#ffffff" opacity="0.7" />
          <circle cx="51" cy="15" r="0.8" fill="#ffffff" opacity="0.55" />
          <circle cx="50" cy="51" r="0.9" fill="#ffffff" opacity="0.5" />
          <circle cx="32" cy="33.5" r="5.4" fill="#fff6dc" opacity="0.3" />
          <path fill="url(#star)" d={ICON_STAR_PATH} />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
