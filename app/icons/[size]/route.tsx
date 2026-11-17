import { brandIcon } from "@/lib/brand-icon";

const SIZES = new Set(["192", "512", "maskable-512"]);

export const dynamic = "force-static";
export function generateStaticParams() {
  return [...SIZES].map((size) => ({ size }));
}

export async function GET(_request: Request, context: { params: Promise<{ size: string }> }) {
  const { size } = await context.params;
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  if (size === "maskable-512") return brandIcon(512, { maskable: true });
  return brandIcon(Number(size), { rounded: false });
}
