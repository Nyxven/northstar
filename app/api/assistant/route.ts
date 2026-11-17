import { and, asc, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ActionError } from "@/lib/action";
import { AI_NOT_CONFIGURED, AiError, PLAIN_MATH_RULE, aiReady, streamCompletion, type ChatMessage } from "@/lib/ai";
import { getUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { conversations, messages } from "@/lib/db/schema";
import { clip, getDocumentText } from "@/lib/document-text";
import { studentContext } from "@/lib/material";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  conversationId: z.string().uuid().nullable().optional(),
  message: z.string().trim().min(1, "Type a question first.").max(8000, "Keep your message under 8,000 characters."),
  documentId: z.string().uuid().nullable().optional(),
});

function systemPrompt(context: string, today: string) {
  return [
    `You are Lumi, Northstar's friendly study buddy (a small star spirit), helping a ${context}. Today is ${today}.`,
    "Be warm, encouraging and clear, like a smart older friend. Match explanations to the student's level: start simple, then go deeper if asked.",
    "How to shape answers (the app renders Markdown with special styling):",
    "- Open with the direct answer in one or two sentences. No preamble like 'Great question'.",
    "- For anything longer, use short sections with '### ' headings (a fitting emoji at the start of a heading is fine; none in body text).",
    "- Use numbered lists for steps and procedures, bullets for lists of ideas, and a Markdown table for comparisons.",
    "- Put each key formula or equation on its own line wrapped in backticks, e.g. `d/dx (xⁿ) = n·xⁿ⁻¹`; it is shown as a formula card.",
    "- Add callouts as blockquotes, at most two per answer: '> **Tip:** ...' for shortcuts or memory tricks, '> **Watch out:** ...' for common mistakes, '> **Remember:** ...' for the one-line takeaway.",
    "- For maths and science, include one short worked example.",
    "- When it helps learning, end with '> **Try it:** ' and one quick practice question (answer hidden unless asked).",
    "- Keep most answers under about 250 words unless the student asks for more detail. Bold only a few key terms.",
    "You can explain concepts, answer academic questions, summarise notes, make study guides and practice questions, help plan reviews, and explain how Philippine college admissions and scholarships generally work.",
    "Honesty rules:",
    "- If you are not sure, say so plainly. Never bluff.",
    "- Clearly separate what is well established from what is your assumption or general advice.",
    "- Never state specific admission or scholarship deadlines, fees, slots, cut-off scores or requirements as fact. These change every year. Explain what is typical if helpful, label it as general, and tell the student to confirm on the official website or in Northstar's Updates page, which links to sources.",
    "- When the student shares a document, base answers on it and say when something is not in it.",
    "Use fenced code blocks only for real programming code.",
    PLAIN_MATH_RULE,
  ].join("\n");
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
  if (!aiReady()) return NextResponse.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  const input = parsed.data;

  if (!(await rateLimit(`ai:chat:${user.id}`, 60, 3600))) {
    return NextResponse.json({ error: "You have sent a lot of messages this hour. Please take a short break and try again." }, { status: 429 });
  }

  /* Load or create the conversation, always scoped to this user. */
  let conversationId = input.conversationId ?? null;
  if (conversationId) {
    const owned = await db()
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, user.id)))
      .limit(1);
    if (!owned[0]) return NextResponse.json({ error: "That conversation no longer exists." }, { status: 404 });
  } else {
    const title = input.message.replace(/\s+/g, " ").slice(0, 60);
    const created = await db().insert(conversations).values({ userId: user.id, title }).returning({ id: conversations.id });
    conversationId = created[0]?.id as string;
  }

  const history = await db()
    .select({ role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(16);
  history.reverse();

  let documentNote = "";
  if (input.documentId) {
    try {
      const doc = await getDocumentText(user.id, input.documentId);
      documentNote = `\n\nThe student shared their document "${doc.name}". Use it as the main source:\n<document>\n${clip(doc.text, 12_000)}\n</document>`;
    } catch (error) {
      const message = error instanceof ActionError ? error.message : "That document could not be read.";
      return NextResponse.json({ error: message }, { status: 422 });
    }
  }

  await db().insert(messages).values({ conversationId, role: "user", content: input.message });

  const chat: ChatMessage[] = [
    { role: "system", content: systemPrompt(studentContext(user), formatDate(user.today, "long")) + documentNote },
    ...history.map((m) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: clip(m.content, 4000) })),
    { role: "user", content: input.message },
  ];

  const id = conversationId;
  try {
    const stream = await streamCompletion({ messages: chat, temperature: 0.5, maxTokens: 1600 }, async (full) => {
      const text = full.trim();
      if (text) await db().insert(messages).values({ conversationId: id, role: "assistant", content: text });
      await db().update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, id));
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Conversation-Id": id,
      },
    });
  } catch (error) {
    const status = error instanceof AiError ? error.status : 502;
    const message = error instanceof AiError ? error.message : "The assistant is unavailable right now. Please try again.";
    return NextResponse.json({ error: message, conversationId: id }, { status, headers: { "X-Conversation-Id": id } });
  }
}

/** Messages of one conversation, for reopening it. */
export async function GET(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const owned = await db()
    .select({ id: conversations.id })
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, user.id)))
    .limit(1);
  if (!owned[0]) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const rows = await db()
    .select({ id: messages.id, role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt));
  return NextResponse.json({ messages: rows });
}
