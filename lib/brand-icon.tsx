import { ImageResponse } from "next/og";

/**
 * Renders the Northstar app icon as a PNG at any size: a white four-point
 * north star on the brand blue. `maskable` adds the safe-zone padding that
 * Android uses when it crops icons into circles or squircles.
 */
export function brandIcon(size: number, options: { maskable?: boolean; rounded?: boolean } = {}) {
  const starScale = options.maskable ? 0.52 : 0.68;
  const star = Math.round(size * starScale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #4f84f0 0%, #2f5fd0 100%)",
          borderRadius: options.rounded ? size * 0.22 : 0,
        }}
      >
        <svg width={star} height={star} viewBox="0 0 24 24">
          <path fill="#ffffff" d="M12 .75 14.2 9.8 21.25 12 14.2 14.2 12 23.25 9.8 14.2 2.75 12 9.8 9.8Z" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
