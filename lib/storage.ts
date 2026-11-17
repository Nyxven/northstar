import "server-only";
import { del, get, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { integrations } from "@/lib/env";

/**
 * Private file storage on Vercel Blob.
 *
 * Files live in a *private* blob store, so there is no public URL for any
 * document. The only way to read one is through /api/documents/[id], which
 * checks that the signed-in user owns the row before streaming it. The
 * storage key is never sent to the browser.
 */

export function storageReady() {
  return integrations().storage;
}

export function storageKeyFor(userId: string, documentId: string, filename: string) {
  const safe = filename.replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
  return `users/${userId}/${documentId}/${safe}`;
}

export async function storeFile(key: string, body: Blob | Buffer, contentType: string) {
  await put(key, body, { access: "private", contentType, addRandomSuffix: false, allowOverwrite: false });
}

export async function readFile(key: string) {
  const result = await get(key, { access: "private" });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return result.stream;
}

export async function readFileBuffer(key: string): Promise<Buffer | null> {
  const stream = await readFile(key);
  if (!stream) return null;
  return Buffer.from(await new Response(stream).arrayBuffer());
}

export async function deleteFile(key: string) {
  try {
    await del(key);
  } catch (error) {
    console.error("Could not delete stored file:", error);
  }
}

export async function deleteAllUserFiles(userId: string) {
  if (!storageReady()) return;
  const rows = await db().select({ key: documents.storageKey }).from(documents).where(eq(documents.userId, userId));
  if (rows.length === 0) return;
  try {
    await del(rows.map((r) => r.key));
  } catch (error) {
    console.error("Could not delete stored files for account:", error);
  }
}
