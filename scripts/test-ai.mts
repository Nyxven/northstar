/**
 * Offline test of lib/ai.ts against a fake OpenAI-compatible server.
 * Run: npm run test:ai   (no API key or network needed)
 *
 * Each scenario mimics something real providers do: rate limits, models that
 * never start, keep-alives and frames split across packets (the cause of the
 * November 2026 hangs), stalls mid-answer, and endless output.
 */
import { spawn } from "node:child_process";
import http from "node:http";
import { z } from "zod";

const PORT = 4599;
Object.assign(process.env, {
  DATABASE_URL: process.env.DATABASE_URL ?? "postgres://test:test@localhost/test",
  SESSION_SECRET: process.env.SESSION_SECRET ?? "0123456789abcdef0123456789abcdef0123456789",
  CRON_SECRET: process.env.CRON_SECRET ?? "0123456789abcdef0123",
  AI_API_KEY: "test",
  AI_BASE_URL: `http://localhost:${PORT}/v1`,
});

/* Child mode: lib/env caches settings per process, so each scenario runs in its own process. */
if (process.argv.includes("--child")) {
  const { generateJson } = await import("../lib/ai");
  const t0 = Date.now();
  let outcome = "ok";
  try {
    await generateJson(z.object({ title: z.string() }).passthrough(), { system: "s", prompt: "p", timeoutMs: Number(process.env.LIMIT_MS) });
  } catch (error) {
    outcome = error instanceof Error ? error.message : String(error);
  }
  console.log("RESULT " + JSON.stringify({ outcome, ms: Date.now() - t0 }));
  process.exit(0);
}

function runChild(models: string, limitMs: number): Promise<{ outcome: string; ms: number }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1]!, "--child"], {
      env: { ...process.env, AI_MODEL: models, LIMIT_MS: String(limitMs) },
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("close", () => {
      const line = out.split("\n").find((l) => l.startsWith("RESULT "));
      resolve(line ? JSON.parse(line.slice(7)) : { outcome: "child crashed", ms: 0 });
    });
  });
}

const frame = (content: string) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const ANSWER = JSON.stringify({ title: "T", questions: [{ type: "true_false", prompt: "p", answer: "True" }] });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* Behaviour is chosen by the model name's prefix, e.g. "rl-1" behaves as "rl". */
const server = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const kind = String(JSON.parse(body).model).split("-")[0];
  if (kind === "rl") {
    res.writeHead(429, { "content-type": "application/json" });
    return res.end('{"error":{"message":"rate limited"}}');
  }
  res.writeHead(200, { "content-type": "text/event-stream" });
  res.write(": OPENROUTER PROCESSING\n\n");
  if (kind === "slow") return; // accepts, then never answers
  if (kind === "stall") return void res.write(frame('{"ti')); // starts, then goes silent
  if (kind === "drip") {
    for (;;) {
      await wait(1000);
      if (res.destroyed) return;
      res.write(frame("x"));
    }
  }
  if (kind === "flood") {
    for (;;) {
      await new Promise((r) => setImmediate(r));
      if (res.destroyed) return;
      res.write(frame("  \n "));
    }
  }
  // "good": a valid answer, sent as frames split mid-line across packets.
  const all = ANSWER.match(/.{1,8}/g)!.map(frame).join("") + "data: [DONE]\n\n";
  for (let i = 0; i < all.length; i += 13) {
    await wait(20);
    res.write(all.slice(i, i + 13));
  }
  res.end();
});

type Scenario = { name: string; models: string; limitMs: number; expect: "ok" | RegExp; maxMs: number };
const scenarios: Scenario[] = [
  { name: "normal answer split across packets", models: "good-1", limitMs: 20_000, expect: "ok", maxMs: 5_000 },
  { name: "rate limited, then next model", models: "rl-1,good-2", limitMs: 20_000, expect: "ok", maxMs: 5_000 },
  { name: "model never starts, then next model", models: "slow-1,good-3", limitMs: 40_000, expect: "ok", maxMs: 20_000 },
  { name: "model stalls mid-answer, then next model", models: "stall-1,good-4", limitMs: 45_000, expect: "ok", maxMs: 20_000 },
  { name: "endless output is cut off", models: "flood-1", limitMs: 20_000, expect: /too long/, maxMs: 21_000 },
  { name: "slow trickle hits the deadline", models: "drip-1", limitMs: 6_000, expect: /too long/, maxMs: 8_000 },
  { name: "every model too slow", models: "slow-2", limitMs: 6_000, expect: /too long/, maxMs: 8_000 },
];

await new Promise<void>((r) => server.listen(PORT, r));
let failures = 0;
for (const s of scenarios) {
  const { outcome, ms } = await runChild(s.models, s.limitMs);
  const pass = (s.expect === "ok" ? outcome === "ok" : s.expect.test(outcome)) && ms <= s.maxMs;
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${s.name}  (${ms} ms${outcome === "ok" ? "" : `: ${outcome}`})`);
}
server.closeAllConnections();
server.close();
console.log(failures ? `\n${failures} scenario(s) failed` : "\nAll AI scenarios passed");
process.exit(failures ? 1 : 0);
