import "server-only";
import type { z } from "zod";
import { appUrl, env, integrations } from "@/lib/env";

/**
 * Thin client for any OpenAI-compatible chat API (OpenRouter by default).
 * The key never leaves the server; every caller goes through a route or
 * server action that has already authenticated the user.
 */

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export class AiError extends Error {
  constructor(
    message: string,
    public readonly status = 502,
  ) {
    super(message);
  }
}

export function aiReady() {
  return integrations().ai;
}

export const AI_NOT_CONFIGURED =
  "The AI features are not connected on this Northstar yet. The site owner needs to add AI_API_KEY (and optionally AI_BASE_URL and AI_MODEL).";

function config() {
  const e = env();
  if (!e.AI_API_KEY) throw new AiError(AI_NOT_CONFIGURED, 503);
  const base = (e.AI_BASE_URL ?? "https://openrouter.ai/api/v1").replace(/\/$/, "");
  const headers: Record<string, string> = { Authorization: `Bearer ${e.AI_API_KEY}`, "Content-Type": "application/json" };
  if (base.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = appUrl();
    headers["X-Title"] = "Northstar";
  }
  /* AI_MODEL may list several models, comma-separated: they are tried in order. */
  const models = (e.AI_MODEL ?? DEFAULT_MODEL)
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return { url: `${base}/chat/completions`, headers, models: models.length ? models : [DEFAULT_MODEL] };
}

const DEFAULT_MODEL = "google/gemma-4-31b-it:free";

/** Statuses where the next model in the list may well succeed. */
const TRY_NEXT_MODEL = new Set([404, 429, 502, 503]);

function explain(status: number) {
  if (status === 401 || status === 403) return "The AI provider rejected the API key. The site owner should check AI_API_KEY.";
  if (status === 402) return "The AI provider account is out of credits.";
  if (status === 404) return "The configured AI model was not found. The site owner should check AI_MODEL.";
  if (status === 429) return "The AI provider is rate limiting requests right now. Please try again in a minute.";
  return `The AI provider returned an error (${status}). Please try again.`;
}

type CompletionOptions = {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
  timeoutMs?: number;
};

async function request(options: CompletionOptions, stream: boolean) {
  const { url, headers, models } = config();
  const deadline = Date.now() + (options.timeoutMs ?? 55_000);
  let lastStatus = 0;

  for (const [index, model] of models.entries()) {
    const body: Record<string, unknown> = {
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.4,
      max_tokens: options.maxTokens ?? 1800,
      stream,
    };
    if (options.json) body.response_format = { type: "json_object" };
    const send = () =>
      fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(Math.max(5_000, deadline - Date.now())),
      });

    let response: Response;
    try {
      response = await send();
      /* Some open models do not support JSON mode: retry once as plain text. */
      if (response.status === 400 && options.json) {
        delete body.response_format;
        response = await send();
      }
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "TimeoutError";
      throw new AiError(timedOut ? "The AI took too long to respond. Please try again." : "Could not reach the AI provider. Please try again.", 504);
    }
    if (response.ok) return response;

    lastStatus = response.status;
    console.error(`AI provider error (model ${model}):`, response.status, (await response.text().catch(() => "")).slice(0, 300));
    const hasNext = index < models.length - 1 && Date.now() < deadline - 5_000;
    if (!hasNext || !TRY_NEXT_MODEL.has(response.status)) break;
  }
  throw new AiError(explain(lastStatus), lastStatus === 429 ? 429 : 502);
}

export async function complete(options: CompletionOptions): Promise<string> {
  const response = await request(options, false);
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new AiError("The AI returned an empty answer. Please try again.");
  return text;
}

/** Streams the answer as plain text chunks. `onDone` receives the full text once finished. */
export async function streamCompletion(options: CompletionOptions, onDone: (fullText: string) => Promise<void>): Promise<ReadableStream<Uint8Array>> {
  const response = await request(options, true);
  const reader = response.body?.getReader();
  if (!reader) throw new AiError("The AI returned an empty answer. Please try again.");

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let full = "";

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          await onDone(full);
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const delta = (JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content;
            if (delta) {
              full += delta;
              controller.enqueue(encoder.encode(delta));
            }
          } catch {
            /* Ignore keep-alive comments and partial frames. */
          }
        }
      } catch (error) {
        console.error("AI stream failed:", error);
        if (full) await onDone(full).catch(() => undefined);
        controller.error(error);
      }
    },
    async cancel() {
      await reader.cancel().catch(() => undefined);
      if (full) await onDone(full).catch(() => undefined);
    },
  });
}

function extractJson(text: string): unknown {
  const cleaned = text.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error("No JSON object found");
  }
}

/**
 * Asks for structured output and validates it. If the model returns
 * something malformed it gets one chance to correct itself; after that the
 * caller receives a clear error instead of unvalidated data.
 */
export async function generateJson<S extends z.ZodType>(
  schema: S,
  options: { system: string; prompt: string; temperature?: number; maxTokens?: number; timeoutMs?: number },
): Promise<z.infer<S>> {
  const messages: ChatMessage[] = [
    { role: "system", content: `${options.system}\n\nRespond with a single valid JSON object and nothing else. No markdown fences, no commentary.` },
    { role: "user", content: options.prompt },
  ];
  let lastProblem = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await complete({
      messages:
        attempt === 0
          ? messages
          : [...messages, { role: "user", content: `Your previous reply was not usable (${lastProblem}). Reply again with only the corrected JSON object.` }],
      temperature: options.temperature ?? 0.3,
      maxTokens: options.maxTokens ?? 3000,
      timeoutMs: options.timeoutMs,
      json: true,
    });
    try {
      const parsed = schema.safeParse(extractJson(text));
      if (parsed.success) return parsed.data;
      lastProblem = parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    } catch {
      lastProblem = "it was not valid JSON";
    }
  }
  throw new AiError("The AI could not produce a usable result this time. Please try again, or shorten the material.");
}
