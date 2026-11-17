import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { readFile, storageReady } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Types that are safe to show inside the browser; everything else downloads. */
const PREVIEWABLE = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"]);

/**
 * The only way to read an uploaded document. Looks the file up by id AND
 * owner, so guessing or sharing an id never exposes someone else's file,
 * then streams it from private storage. Responses are never cached.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in to view this document." }, { status: 401 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!storageReady()) return NextResponse.json({ error: "File storage is not configured." }, { status: 503 });

  const rows = await db()
    .select({ name: documents.name, contentType: documents.contentType, storageKey: documents.storageKey })
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.userId, user.id), isNotNull(documents.uploadedAt)))
    .limit(1);
  const doc = rows[0];
  if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const stream = await readFile(doc.storageKey);
  if (!stream) return NextResponse.json({ error: "This file is no longer available." }, { status: 404 });

  const download = request.nextUrl.searchParams.get("download") === "1" || !PREVIEWABLE.has(doc.contentType);
  const encoded = encodeURIComponent(doc.name);
  const headers: Record<string, string> = {
    "Content-Type": doc.contentType,
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encoded}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  /* Browsers cannot render a sandboxed PDF, so the sandbox applies to every other type. */
  if (doc.contentType !== "application/pdf") {
    headers["Content-Security-Policy"] = "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox";
  }
  return new NextResponse(stream, { headers });
}
