"use server";

import { randomUUID } from "node:crypto";
import { head } from "@vercel/blob";
import { and, eq, isNull, lt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { ALLOWED_UPLOAD_TYPES, DOCUMENT_CATEGORIES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { db } from "@/lib/db";
import { applications, documents } from "@/lib/db/schema";
import { deleteFile, storageKeyFor, storageReady } from "@/lib/storage";
import { formatBytes } from "@/lib/utils";

const uuid = z.string().uuid();
const filename = z
  .string()
  .trim()
  .min(1, "Give the document a name.")
  .max(160, "Keep the name under 160 characters.")
  .refine((v) => !/[\\/\u0000-\u001f]/.test(v), "Names cannot contain slashes.");

async function ownApplicationId(userId: string, applicationId: string | null | undefined) {
  if (!applicationId) return null;
  const rows = await db()
    .select({ id: applications.id })
    .from(applications)
    .where(and(eq(applications.id, applicationId), eq(applications.userId, userId)))
    .limit(1);
  if (!rows[0]) throw new ActionError("That application no longer exists.");
  return applicationId;
}

const prepareSchema = z.object({
  name: filename,
  contentType: z.string().max(120),
  sizeBytes: z.number().int().positive(),
  category: z.enum(DOCUMENT_CATEGORIES),
  applicationId: uuid.nullable().optional(),
});

/**
 * Step 1 of an upload. The server decides whether the file is acceptable and
 * where it will live, and records a pending row. The browser then uploads
 * straight to private storage with a short-lived token that only works for
 * that exact path (see /api/documents/upload).
 */
export const prepareUpload = authed(prepareSchema, async (user, input) => {
  if (!storageReady()) {
    throw new ActionError("File storage is not connected on this Northstar yet. The site owner needs to add a private Blob store.");
  }
  if (!ALLOWED_UPLOAD_TYPES[input.contentType]) {
    throw new ActionError("That file type is not supported. Upload a PDF, JPG, PNG, WEBP, DOC, DOCX or TXT file.");
  }
  if (input.sizeBytes > MAX_UPLOAD_BYTES) {
    throw new ActionError(`Files can be at most ${formatBytes(MAX_UPLOAD_BYTES)}. This one is ${formatBytes(input.sizeBytes)}.`);
  }
  const applicationId = await ownApplicationId(user.id, input.applicationId);

  /* Clear out abandoned uploads from earlier attempts. */
  await db()
    .delete(documents)
    .where(and(eq(documents.userId, user.id), isNull(documents.uploadedAt), lt(documents.createdAt, new Date(Date.now() - 60 * 60 * 1000))));

  const id = randomUUID();
  const storageKey = storageKeyFor(user.id, id, input.name);
  await db().insert(documents).values({
    id,
    userId: user.id,
    applicationId,
    name: input.name,
    category: input.category,
    contentType: input.contentType,
    sizeBytes: input.sizeBytes,
    storageKey,
  });
  return { id, pathname: storageKey };
});

/** Step 3 of an upload: confirm the file really reached storage before listing it. */
export const finalizeUpload = authed(z.object({ id: uuid }), async (user, { id }) => {
  const rows = await db()
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.userId, user.id)))
    .limit(1);
  const doc = rows[0];
  if (!doc) throw new ActionError("That upload was not found. Please try again.");

  let size: number;
  try {
    size = (await head(doc.storageKey)).size;
  } catch {
    await db().delete(documents).where(eq(documents.id, doc.id));
    throw new ActionError("The upload did not finish. Please try again.");
  }
  if (size > MAX_UPLOAD_BYTES) {
    await deleteFile(doc.storageKey);
    await db().delete(documents).where(eq(documents.id, doc.id));
    throw new ActionError(`Files can be at most ${formatBytes(MAX_UPLOAD_BYTES)}.`);
  }

  await db().update(documents).set({ uploadedAt: new Date(), sizeBytes: size }).where(eq(documents.id, doc.id));
  revalidatePath("/", "layout");
});

export const cancelUpload = authed(z.object({ id: uuid }), async (user, { id }) => {
  const removed = await db()
    .delete(documents)
    .where(and(eq(documents.id, id), eq(documents.userId, user.id), isNull(documents.uploadedAt)))
    .returning({ key: documents.storageKey });
  if (removed[0]) await deleteFile(removed[0].key);
});

const updateSchema = z.object({
  id: uuid,
  name: filename,
  category: z.enum(DOCUMENT_CATEGORIES),
  applicationId: uuid.nullable(),
});

export const updateDocument = authed(updateSchema, async (user, input) => {
  const applicationId = await ownApplicationId(user.id, input.applicationId);
  const updated = await db()
    .update(documents)
    .set({ name: input.name, category: input.category, applicationId })
    .where(and(eq(documents.id, input.id), eq(documents.userId, user.id)))
    .returning({ id: documents.id });
  if (!updated[0]) throw new ActionError("That document no longer exists.");
  revalidatePath("/", "layout");
});

export const deleteDocument = authed(z.object({ id: uuid }), async (user, { id }) => {
  const removed = await db()
    .delete(documents)
    .where(and(eq(documents.id, id), eq(documents.userId, user.id)))
    .returning({ key: documents.storageKey });
  if (removed[0]) await deleteFile(removed[0].key);
  revalidatePath("/", "layout");
});
