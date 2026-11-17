import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/guard";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { storageReady } from "@/lib/storage";

export const runtime = "nodejs";

/**
 * Issues a one-off upload token for a file the signed-in user has already
 * registered with prepareUpload. The token is bound to that exact storage
 * path, content type and size limit, so it cannot be used to write anywhere
 * else or to overwrite another person's file.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!storageReady()) return NextResponse.json({ error: "File storage is not configured." }, { status: 503 });

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getUser();
        if (!user) throw new Error("Not signed in.");
        const rows = await db()
          .select({ id: documents.id, contentType: documents.contentType })
          .from(documents)
          .where(and(eq(documents.storageKey, pathname), eq(documents.userId, user.id), isNull(documents.uploadedAt)))
          .limit(1);
        const doc = rows[0];
        if (!doc) throw new Error("This upload was not registered.");
        return {
          allowedContentTypes: [doc.contentType],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: false,
          allowOverwrite: false,
          tokenPayload: JSON.stringify({ documentId: doc.id }),
        };
      },
      onUploadCompleted: async ({ tokenPayload }) => {
        /* Backup for finalizeUpload, in case the browser closes right after uploading. */
        try {
          const { documentId } = JSON.parse(tokenPayload ?? "{}") as { documentId?: string };
          if (documentId) {
            await db()
              .update(documents)
              .set({ uploadedAt: new Date() })
              .where(and(eq(documents.id, documentId), isNull(documents.uploadedAt)));
          }
        } catch (error) {
          console.error("Upload completion hook failed:", error);
        }
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload was refused." }, { status: 400 });
  }
}
