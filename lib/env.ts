import { z } from "zod";

/**
 * Environment variables are validated on first use rather than at import
 * time, so `next build` can collect pages without every secret present.
 * Optional integrations report themselves as "not configured" instead of
 * failing: the UI explains what is missing.
 */
const schema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  CRON_SECRET: z.string().min(16).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  AI_BASE_URL: z.string().url().optional(),
  AI_API_KEY: z.string().min(1).optional(),
  AI_MODEL: z.string().min(1).optional(),
  AI_VISION_MODEL: z.string().min(1).optional(),
  TAVILY_API_KEY: z.string().min(1).optional(),
  BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).optional(),
  VAPID_PUBLIC_KEY: z.string().min(20).optional(),
  VAPID_PRIVATE_KEY: z.string().min(20).optional(),
  VAPID_SUBJECT: z.string().min(5).optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;
  const blank = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);
  const parsed = schema.safeParse({
    DATABASE_URL: blank(process.env.DATABASE_URL),
    SESSION_SECRET: blank(process.env.SESSION_SECRET),
    CRON_SECRET: blank(process.env.CRON_SECRET),
    NEXT_PUBLIC_APP_URL: blank(process.env.NEXT_PUBLIC_APP_URL),
    AI_BASE_URL: blank(process.env.AI_BASE_URL),
    AI_API_KEY: blank(process.env.AI_API_KEY),
    AI_MODEL: blank(process.env.AI_MODEL),
    AI_VISION_MODEL: blank(process.env.AI_VISION_MODEL),
    TAVILY_API_KEY: blank(process.env.TAVILY_API_KEY),
    BLOB_READ_WRITE_TOKEN: blank(process.env.BLOB_READ_WRITE_TOKEN),
    RESEND_API_KEY: blank(process.env.RESEND_API_KEY),
    EMAIL_FROM: blank(process.env.EMAIL_FROM),
    VAPID_PUBLIC_KEY: blank(process.env.VAPID_PUBLIC_KEY),
    VAPID_PRIVATE_KEY: blank(process.env.VAPID_PRIVATE_KEY),
    VAPID_SUBJECT: blank(process.env.VAPID_SUBJECT),
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration. ${problems}`);
  }
  cached = parsed.data;
  return cached;
}

/** Which optional integrations are usable right now. Safe to show in the UI. */
export function integrations() {
  const e = env();
  return {
    ai: Boolean(e.AI_API_KEY),
    search: Boolean(e.TAVILY_API_KEY),
    storage: Boolean(e.BLOB_READ_WRITE_TOKEN),
    email: Boolean(e.RESEND_API_KEY && e.EMAIL_FROM),
    push: Boolean(e.VAPID_PUBLIC_KEY && e.VAPID_PRIVATE_KEY),
  };
}

export function appUrl(): string {
  const explicit = env().NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
