import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { ActionError } from "@/lib/action";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { readFileBuffer, storageReady } from "@/lib/storage";

const MAX_STORED_CHARS = 200_000;

export const TEXT_SOURCE_TYPES = new Set(["application/pdf", "text/plain"]);

/** Pulls readable text out of a PDF or plain-text file. Scanned PDFs (images only) yield nothing. */
export async function extractText(buffer: Buffer | Uint8Array, contentType: string): Promise<string> {
  if (contentType === "text/plain") return Buffer.from(buffer).toString("utf8").slice(0, MAX_STORED_CHARS);
  if (contentType === "application/pdf") {
    const { extractText: extractPdf, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractPdf(pdf, { mergePages: true });
    return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_STORED_CHARS);
  }
  throw new ActionError("Only PDF and TXT files can be read as study material. For other files, paste the text instead.");
}

/**
 * Returns the text of one of the user's own documents, extracting and
 * caching it on first use. Ownership is part of the lookup, so a document
 * id from another account simply does not exist here.
 */
export async function getDocumentText(userId: string, documentId: string): Promise<{ name: string; text: string }> {
  const rows = await db()
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.userId, userId), isNotNull(documents.uploadedAt)))
    .limit(1);
  const doc = rows[0];
  if (!doc) throw new ActionError("That document no longer exists.");
  if (doc.extractedText) return { name: doc.name, text: doc.extractedText };
  if (!TEXT_SOURCE_TYPES.has(doc.contentType)) {
    throw new ActionError("Only PDF and TXT documents can be used as study material.");
  }
  if (!storageReady()) throw new ActionError("File storage is not connected, so this document cannot be read.");

  const buffer = await readFileBuffer(doc.storageKey);
  if (!buffer) throw new ActionError("That file is no longer available in storage.");
  let text: string;
  try {
    text = await extractText(buffer, doc.contentType);
  } catch (error) {
    if (error instanceof ActionError) throw error;
    console.error("Text extraction failed:", error);
    throw new ActionError("We could not read text from that file. It may be damaged or password protected.");
  }
  if (text.trim().length < 40) {
    throw new ActionError("That file has no readable text. Scanned pages are images: try a text-based PDF or paste your notes.");
  }
  await db().update(documents).set({ extractedText: text }).where(eq(documents.id, doc.id));
  return { name: doc.name, text };
}

/** Keeps prompts within a sensible size while preserving the start and end of long material. */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = Math.floor(max * 0.75);
  return `${text.slice(0, head)}\n\n[... middle of the material omitted for length ...]\n\n${text.slice(-(max - head))}`;
}
