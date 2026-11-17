import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/guard";
import { env } from "@/lib/env";

/* TEMPORARY diagnostic (preview only): do timers fire on this platform, alone and during an AI stream? */
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const out: Record<string, unknown> = {};

  let t0 = Date.now();
  await new Promise((r) => setTimeout(r, 3000));
  out.plainTimerMs = Date.now() - t0;

  const e = env();
  t0 = Date.now();
  const ticks: number[] = [];
  const interval = setInterval(() => ticks.push(Date.now() - t0), 2000);
  let chunks = 0;
  let text = 0;
  try {
    const response = await fetch(`${(e.AI_BASE_URL ?? "https://openrouter.ai/api/v1").replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${e.AI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "mistralai/mistral-small-3.2-24b-instruct",
        stream: true,
        max_tokens: 400,
        messages: [{ role: "user", content: "List 8 derivative rules, one line each." }],
      }),
    });
    out.status = response.status;
    const reader = response.body!.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks++;
      const s = dec.decode(value, { stream: true });
      if (s.includes('"content":"')) text += s.length;
      if (Date.now() - t0 > 40_000) {
        out.cutAt40s = true;
        await reader.cancel();
        break;
      }
    }
  } catch (error) {
    out.error = String(error);
  }
  clearInterval(interval);
  out.streamMs = Date.now() - t0;
  out.chunks = chunks;
  out.textBytes = text;
  out.intervalTicksDuringStream = ticks;
  return NextResponse.json(out);
}
