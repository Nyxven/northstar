import { NextResponse } from "next/server";
import { ActionError } from "@/lib/action";
import { getUser } from "@/lib/auth/guard";
import { extractText, TEXT_SOURCE_TYPES } from "@/lib/document-text";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Reads the text out of a PDF or TXT file the student picks while making
 * flashcards or a quiz. The file is processed in memory and never stored.
 */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  if (!(await rateLimit(`extract:${user.id}`, 30, 3600))) {
    return NextResponse.json({ error: "You have read a lot of files this hour. Please try again later." }, { status: 429 });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "That file is too large to read here. Use a file under 4 MB." }, { status: 413 });
  }
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF or TXT file." }, { status: 400 });
  if (!TEXT_SOURCE_TYPES.has(file.type)) return NextResponse.json({ error: "Only PDF and TXT files can be read. For other files, paste the text." }, { status: 415 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Use a file under 4 MB, or upload it in Documents and pick it from there." }, { status: 413 });

  try {
    const text = await extractText(Buffer.from(await file.arrayBuffer()), file.type);
    if (text.trim().length < 40) {
      return NextResponse.json({ error: "That file has no readable text. Scanned pages are images: try a text-based PDF or paste your notes." }, { status: 422 });
    }
    return NextResponse.json({ name: file.name, text: text.slice(0, 60_000), truncated: text.length > 60_000 });
  } catch (error) {
    if (error instanceof ActionError) return NextResponse.json({ error: error.message }, { status: 415 });
    console.error("Extraction failed:", error);
    return NextResponse.json({ error: "We could not read that file. It may be damaged or password protected." }, { status: 422 });
  }
}
