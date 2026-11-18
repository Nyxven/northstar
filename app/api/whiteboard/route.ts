import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_NOT_CONFIGURED, AiError, aiReady, streamCompletion, type ChatMessage, type ContentPart } from "@/lib/ai";
import { getUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { whiteboards } from "@/lib/db/schema";
import { clip } from "@/lib/document-text";
import { studentContext } from "@/lib/material";
import { markPlanItemDone } from "@/lib/plans";
import { rateLimit } from "@/lib/rate-limit";
import { BOARD_ICONS, parseBoard, type BoardSection } from "@/lib/whiteboard";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_SECTIONS = 12;

const bodySchema = z
  .object({
    boardId: z.string().uuid().nullable().optional(),
    question: z.string().trim().max(2000, "Keep your question under 2,000 characters.").default(""),
    image: z
      .string()
      .max(3_000_000, "That photo is too large. Try a smaller one.")
      .regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, "That photo could not be read.")
      .nullable()
      .optional(),
    planItemId: z.string().uuid().nullable().optional(),
  })
  .refine((b) => b.question.length > 0 || Boolean(b.image), "Type a question or add a photo.");

function systemPrompt(context: string, withPhoto: boolean) {
  return String.raw`You are Lumi, Northstar's friendly study buddy (a small star spirit), teaching a ${context} on a whiteboard. You talk out loud while writing short notes on the board, like a great tutor.

OUTPUT FORMAT (strict): JSON Lines. Every line is one complete JSON object on a single line. No markdown, no code fences, no blank lines, nothing else.
Line 1: {"title":"short board title","problem":"the question restated in one sentence${withPhoto ? " (read it carefully from the photo)" : ""}"}
Then 4 to 9 step lines, in teaching order: {"say":"...","write":[...]}
- "say": what you say out loud during this step. 1 to 3 short, warm, spoken sentences. Say maths in words ("36 over 6 million"). Explain, do not read the board word for word.
- "write": 1 to 5 items that appear on the board during this step. Board text is short notes, never paragraphs (about 60 characters at most per text item).
Item types:
{"t":"heading","text":"Problem 1: Finding PPM"}  once at the start of each problem or part
{"t":"label","text":"G: Given"}  a coloured sub-heading
{"t":"text","text":"a short note, with inline maths in dollars like $m_s = 36$ mg"}
{"t":"math","tex":"PPM = \\frac{m_s}{m_{sol}} \\times 10^6"}  a formula or one working line on its own (LaTeX)
{"t":"list","items":["short note","short note"]}  2 to 5 bullets
{"t":"table","rows":[["Header","Header"],["cell","cell"]]}  for comparisons
{"t":"icon","name":"flask"}  optional doodle at the start of a problem; name is one of: ${BOARD_ICONS.join(", ")}
{"t":"note","text":"Watch out: ..."}  one tip or common mistake
{"t":"answer","text":"$PPM = 6$"}  the final answer, circled; once per problem, in its last step
Teaching style:
- Calculations: the formula first, then "G: Given", "R: Required", "E & S: Equation & Solve" labels, each working line as its own math item, then the circled answer.
- Concepts: the big idea first, then the key parts, a simple example or analogy, and end with a quick check question in the last "say".
- LaTeX only inside "tex" or between $...$. Inside JSON strings, double every backslash: \\frac, \\times, \\sqrt.
- Be accurate. If the question${withPhoto ? " or photo" : ""} is unclear, say what you assumed in the first step.
- For questions unrelated to studying, steer back kindly in one short step.`;
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  if (!aiReady()) return NextResponse.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  const input = parsed.data;

  if (!(await rateLimit(`ai:whiteboard:${user.id}`, 30, 3600))) {
    return NextResponse.json({ error: "You have asked a lot of whiteboard questions this hour. Please take a short break and try again." }, { status: 429 });
  }

  /* Load or create the board, always scoped to this user. */
  let boardId = input.boardId ?? null;
  let earlier: BoardSection[] = [];
  if (boardId) {
    const rows = await db()
      .select({ id: whiteboards.id, sections: whiteboards.sections })
      .from(whiteboards)
      .where(and(eq(whiteboards.id, boardId), eq(whiteboards.userId, user.id)))
      .limit(1);
    if (!rows[0]) return NextResponse.json({ error: "That board no longer exists." }, { status: 404 });
    earlier = rows[0].sections;
    if (earlier.length >= MAX_SECTIONS) {
      return NextResponse.json({ error: "This board is full. Start a new board for your next question." }, { status: 400 });
    }
  } else {
    const title = input.question.replace(/\s+/g, " ").slice(0, 80) || "Photo question";
    const created = await db().insert(whiteboards).values({ userId: user.id, title }).returning({ id: whiteboards.id });
    boardId = created[0]?.id as string;
  }

  const recap = earlier
    .slice(-3)
    .map((s) => `Q: ${s.question}\nYou covered: ${s.title}. ${s.steps.map((step) => step.say).join(" ")}`)
    .join("\n\n");
  const question = input.question || "Explain and solve the problem in this photo, step by step.";
  const userContent: ChatMessage["content"] = input.image
    ? ([
        { type: "text", text: question },
        { type: "image_url", image_url: { url: input.image } },
      ] satisfies ContentPart[])
    : question;

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(studentContext(user), Boolean(input.image)) },
    ...(recap
      ? [{ role: "system" as const, content: `Earlier on this same board (the student is asking a follow-up; number new problems after these):\n${clip(recap, 3000)}` }]
      : []),
    { role: "user", content: userContent },
  ];

  const id = boardId;
  const isNew = earlier.length === 0;
  try {
    const stream = await streamCompletion(
      { messages, temperature: 0.4, maxTokens: 3500, timeoutMs: 200_000, images: Boolean(input.image) },
      async (full) => {
        const { header, steps } = parseBoard(full, true);
        if (steps.length === 0) {
          console.warn(`Whiteboard answer had no usable steps (${full.length} characters)`);
          if (isNew) await db().delete(whiteboards).where(eq(whiteboards.id, id));
          return;
        }
        const section: BoardSection = {
          question: input.question || header?.problem || "Photo question",
          photo: Boolean(input.image) || undefined,
          title: header?.title || input.question.slice(0, 80) || "Whiteboard",
          steps,
          createdAt: new Date().toISOString(),
        };
        await db()
          .update(whiteboards)
          .set({
            sections: sql`${whiteboards.sections} || ${JSON.stringify([section])}::jsonb`,
            ...(isNew && header?.title ? { title: header.title.slice(0, 120) } : {}),
            updatedAt: new Date(),
          })
          .where(eq(whiteboards.id, id));
        if (input.planItemId) await markPlanItemDone(user.id, input.planItemId);
      },
    );
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Board-Id": id },
    });
  } catch (error) {
    if (isNew) await db().delete(whiteboards).where(eq(whiteboards.id, id));
    const status = error instanceof AiError ? error.status : 502;
    const message = error instanceof AiError ? error.message : "Lumi could not reach the whiteboard right now. Please try again.";
    return NextResponse.json({ error: message }, { status });
  }
}
