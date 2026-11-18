import "server-only";
import type { z } from "zod";
import { appUrl, env, integrations } from "@/lib/env";

/**
 * Thin client for any OpenAI-compatible chat API (OpenRouter by default).
 * The key never leaves the server; every caller goes through a route or
 * server action that has already authenticated the user.
 */

/** A user message may carry images (OpenAI-style content parts) for models that can see. */
export type ContentPart = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
export type ChatMessage = { role: "system" | "user" | "assistant"; content: string | ContentPart[] };

/** Northstar renders plain Markdown without a maths engine, so LaTeX would show as raw code. */
export const PLAIN_MATH_RULE =
  "Write maths in plain text with Unicode symbols, never LaTeX: for example f(x) = x³ → f′(x) = 3x², √x, π, ≤, ×, ÷, and fractions like (x + 1)/2. Do not use \\( \\), \\[ \\], $ or $$ delimiters.";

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
  /* Requests with images only go to models that accept them: AI_VISION_MODEL if set, else AI_MODEL minus known text-only models. */
  const vision = (e.AI_VISION_MODEL ? e.AI_VISION_MODEL.split(",") : models).map((m) => m.trim()).filter((m) => m && !TEXT_ONLY.test(m));
  return {
    url: `${base}/chat/completions`,
    headers,
    models: models.length ? models : [DEFAULT_MODEL],
    visionModels: vision.length ? vision : [DEFAULT_MODEL],
    openRouter: base.includes("openrouter.ai"),
  };
}

const DEFAULT_MODEL = "google/gemma-4-31b-it:free";
const TEXT_ONLY = /gpt-oss|deepseek|kimi|glm-|minimax|qwen3-(?!vl)|llama-3.(?:1|3)/i;

/** Statuses where the next model in the list may well succeed. */
const TRY_NEXT_MODEL = new Set([404, 408, 429, 500, 502, 503, 504]);

/** How long one model may take to start answering before the next one is tried. */
const MODEL_START_TIMEOUT_MS = 15_000;

/** Longest silence allowed once a model has started answering. */
const STALL_TIMEOUT_MS = 12_000;
const STALLED = "Model stalled mid-answer";

/** Far more than any quiz, deck or chat answer needs. */
const MAX_ANSWER_CHARS = 100_000;

/** A streamed frame carrying actual answer text (not a keep-alive or empty delta). */
const HAS_CONTENT = /"content"\s*:\s*"(?:[^"\\]|\\.)+"/;

/**
 * Models that just said "rate limited" (or hung) are skipped for a minute, so
 * every request does not wait on them again. Per server instance, in memory.
 */
const COOLDOWN_MS = 60_000;
const coolingUntil = new Map<string, number>();

function orderModels(models: string[]) {
  const now = Date.now();
  const ready = models.filter((m) => (coolingUntil.get(m) ?? 0) <= now);
  const cooling = models.filter((m) => (coolingUntil.get(m) ?? 0) > now);
  /* If every model is cooling down, still try them all rather than fail outright. */
  return ready.length ? ready : cooling;
}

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
  timeoutMs?: number;
  /** The messages include images: skip models that cannot read them. */
  images?: boolean;
};

/**
 * Sends one request, aborting if the model has not started answering within
 * `startMs`. For streams, "started" means the first piece of answer text, so a
 * model that accepts the request and then stalls is also skipped.
 */
async function attempt(url: string, headers: Record<string, string>, body: Record<string, unknown>, startMs: number, deadline: number) {
  /*
   * Plain timers on one AbortController, deliberately not AbortSignal.timeout()
   * or AbortSignal.any(): those signals can be garbage-collected mid-request in
   * a long-lived server and then never fire, which left requests hanging until
   * the platform killed them. The timers keep the controller alive.
   */
  const controller = new AbortController();
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let chunks = 0;
  const stop = (message: string) => {
    if (controller.signal.aborted) return;
    console.warn(`AI stopped (${body.model}): ${message} after ${chunks} chunks`);
    if (message === STALLED) coolingUntil.set(String(body.model), Date.now() + COOLDOWN_MS);
    const reason = new DOMException(message, "TimeoutError");
    controller.abort(reason);
    reader?.cancel(reason).catch(() => undefined);
  };
  /*
   * Next.js wraps the server's fetch, and an abort signal alone did not reliably
   * stop it there. Every wait below is therefore raced against this promise,
   * which settles as soon as a timer fires, whatever fetch does.
   */
  const aborted = new Promise<never>((_, reject) => {
    controller.signal.addEventListener("abort", () => reject(controller.signal.reason), { once: true });
  });
  aborted.catch(() => undefined);
  const startTimer = setTimeout(() => stop("Model too slow to start"), startMs);
  const deadlineTimer = setTimeout(() => stop("AI deadline reached"), Math.max(1_000, deadline - Date.now()));
  let stallTimer: ReturnType<typeof setTimeout> | undefined;
  const heartbeat = () => {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(() => stop(STALLED), STALL_TIMEOUT_MS);
  };
  const release = () => {
    clearTimeout(startTimer);
    clearTimeout(deadlineTimer);
    clearTimeout(stallTimer);
  };

  try {
    const response = await Promise.race([
      fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: controller.signal, cache: "no-store" }),
      aborted,
    ]);
    if (!response.ok || !body.stream || !response.body) {
      release();
      return response;
    }
    /* Wait for the first real text before committing to this model. */
    reader = response.body.getReader();
    const buffered: Uint8Array[] = [];
    const decoder = new TextDecoder();
    let seen = "";
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), aborted]);
      if (Date.now() > deadline) stop("AI deadline reached");
      if (controller.signal.aborted) throw controller.signal.reason;
      if (done) break;
      chunks++;
      buffered.push(value);
      seen += decoder.decode(value, { stream: true });
      if (HAS_CONTENT.test(seen)) break;
    }
    clearTimeout(startTimer);
    heartbeat();

    /* Replay what was read, then continue the same stream; the deadline and stall timers stay armed. */
    const source = reader;
    const textDecoder = new TextDecoder();
    const rest = new ReadableStream<Uint8Array>({
      async pull(out) {
        const next = buffered.shift();
        if (next) return out.enqueue(next);
        try {
          const { done, value } = await Promise.race([source.read(), aborted]);
          /* Also checked per chunk, so a fast endless stream stops even if a timer is late. */
          if (Date.now() > deadline) stop("AI deadline reached");
          if (controller.signal.aborted) throw controller.signal.reason;
          if (done) {
            release();
            out.close();
          } else {
            chunks++;
            /* Only real answer text counts as progress; OpenRouter's keep-alive comments do not. */
            if (HAS_CONTENT.test(textDecoder.decode(value, { stream: true }))) heartbeat();
            out.enqueue(value);
          }
        } catch (error) {
          release();
          out.error(error);
        }
      },
      cancel(reason) {
        release();
        return source.cancel(reason);
      },
    });
    return new Response(rest, { status: response.status, headers: response.headers });
  } catch (error) {
    release();
    reader?.cancel().catch(() => undefined);
    throw controller.signal.aborted ? controller.signal.reason : error;
  }
}

async function request(options: CompletionOptions, stream: boolean) {
  const { url, headers, models, visionModels, openRouter } = config();
  const deadline = Date.now() + (options.timeoutMs ?? 50_000);
  const queue = orderModels(options.images ? visionModels : models);
  let lastStatus = 0;
  let timedOut = false;

  for (const [index, model] of queue.entries()) {
    const remaining = deadline - Date.now();
    if (remaining < 3_000) break;
    const isLast = index === queue.length - 1;
    const body: Record<string, unknown> = {
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.4,
      max_tokens: options.maxTokens ?? 1800,
      stream,
    };
    /*
     * Strict JSON mode is deliberately not requested: with some models it pads
     * the answer with endless whitespace until max_tokens. The prompt asks for
     * JSON only and extractJson() copes with stray fences or text.
     */
    if (openRouter) {
      /* No hidden "thinking": answers start immediately and tokens are not spent on it. */
      body.reasoning = { enabled: false };
      /* Prefer the provider that generates fastest; answers here are long. */
      body.provider = { sort: "throughput" };
    }
    /* The last model gets all the remaining time; earlier ones only a short head start. */
    const startMs = isLast ? remaining : Math.min(MODEL_START_TIMEOUT_MS, remaining);

    let response: Response;
    try {
      response = await attempt(url, headers, body, startMs, deadline);
      /* Some models reject turning reasoning off: retry once without it. */
      if (response.status === 400 && body.reasoning) {
        delete body.reasoning;
        response = await attempt(url, headers, body, startMs, deadline);
      }
    } catch (error) {
      const slow = error instanceof Error && error.name === "TimeoutError";
      console.error(`AI provider ${slow ? "too slow" : "unreachable"} (model ${model})`);
      if (slow) {
        timedOut = true;
        coolingUntil.set(model, Date.now() + COOLDOWN_MS);
      }
      lastStatus = 504;
      continue;
    }
    if (response.ok) {
      console.info(`AI answering with ${model} after ${Date.now() - (deadline - (options.timeoutMs ?? 50_000))} ms`);
      return response;
    }

    lastStatus = response.status;
    console.error(`AI provider error (model ${model}):`, response.status, (await response.text().catch(() => "")).slice(0, 300));
    if (response.status === 429) coolingUntil.set(model, Date.now() + COOLDOWN_MS);
    if (!TRY_NEXT_MODEL.has(response.status)) break;
  }
  if (lastStatus === 504) {
    throw new AiError(timedOut ? "The AI took too long to respond. Please try again." : "Could not reach the AI provider. Please try again.", 504);
  }
  throw new AiError(explain(lastStatus), lastStatus === 429 ? 429 : 502);
}

/**
 * Full answer as one string. Streams under the hood so a model that is slow to
 * start can be skipped quickly without cutting off long answers.
 */
export async function complete(options: CompletionOptions): Promise<string> {
  const started = Date.now();
  const deadline = started + (options.timeoutMs ?? 50_000);
  for (;;) {
    const stream = await streamCompletion({ ...options, timeoutMs: deadline - Date.now() }, async (full) => {
      console.info(`AI finished: ${full.length} characters in ${Date.now() - started} ms`);
    });
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let text = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
    } catch (error) {
      /* A model that stalled mid-answer is now cooling down: start over with the next one if time allows. */
      const stalled = error instanceof Error && error.message === STALLED;
      if (stalled && deadline - Date.now() > 15_000) continue;
      if (error instanceof AiError) throw error;
      const slow = error instanceof Error && error.name === "TimeoutError";
      throw new AiError(slow ? "The AI took too long to respond. Please try again." : "The AI connection dropped. Please try again.", 504);
    }
    if (!text.trim()) throw new AiError("The AI returned an empty answer. Please try again.");
    return text;
  }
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
        /*
         * Keep reading until there is text to hand on. A pull() that enqueues
         * nothing is not called again by the stream, so returning after a
         * keep-alive comment or a partial line would leave the reader waiting
         * forever (this is what made AI requests hang).
         */
        for (;;) {
          const { done, value } = await reader.read();
          if (done) {
            await onDone(full);
            controller.close();
            return;
          }
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          let enqueued = false;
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
                enqueued = true;
              }
            } catch {
              /* Ignore malformed frames. */
            }
          }
          /* A runaway model (e.g. endless whitespace) is cut off long before memory is a concern. */
          if (full.length > MAX_ANSWER_CHARS) throw new AiError("The AI answer ran far too long. Please try again.");
          if (enqueued) return;
        }
      } catch (error) {
        console.error("AI stream failed:", error);
        reader.cancel(error).catch(() => undefined);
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
    {
      role: "system",
      content: `${options.system}\n\n${PLAIN_MATH_RULE}\n\nRespond with a single valid JSON object and nothing else. No markdown fences, no commentary.`,
    },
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
    });
    try {
      const parsed = schema.safeParse(extractJson(text));
      if (parsed.success) return parsed.data;
      lastProblem = parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    } catch {
      lastProblem = "it was not valid JSON";
    }
    console.warn(`AI JSON attempt ${attempt + 1} unusable: ${lastProblem}`);
  }
  throw new AiError("The AI could not produce a usable result this time. Please try again, or shorten the material.");
}
