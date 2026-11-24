import "server-only";
import { and, eq, gte, inArray, isNull } from "drizzle-orm";
import webpush from "web-push";
import { db } from "@/lib/db";
import { notifications, pushSubscriptions } from "@/lib/db/schema";
import { appUrl, env } from "@/lib/env";

/**
 * Push notifications to the student's phone or computer (Web Push). Needs a
 * VAPID key pair in the environment; without it the feature reports itself as
 * not set up and reminders still appear inside the app.
 */

export function pushReady() {
  const e = env();
  return Boolean(e.VAPID_PUBLIC_KEY && e.VAPID_PRIVATE_KEY);
}

export function pushPublicKey() {
  return pushReady() ? (env().VAPID_PUBLIC_KEY as string) : null;
}

let configured = false;
function configure() {
  if (configured) return;
  const e = env();
  /* Push services only accept an https: or mailto: contact; fall back rather than fail on anything else. */
  const wanted = e.VAPID_SUBJECT ?? appUrl();
  const subject = /^(https:|mailto:)/i.test(wanted) ? wanted : "https://northstar-tracker.vercel.app";
  webpush.setVapidDetails(subject, e.VAPID_PUBLIC_KEY as string, e.VAPID_PRIVATE_KEY as string);
  configured = true;
}

export type PushMessage = { title: string; body?: string | null; url?: string | null; tag?: string };

/** Sends one message to every device the student enabled. Returns how many devices received it. */
export async function sendPush(userId: string, message: PushMessage): Promise<number> {
  if (!pushReady()) return 0;
  configure();
  const subs = await db().select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  if (subs.length === 0) return 0;
  const payload = JSON.stringify({ title: message.title, body: message.body ?? "", url: message.url ?? "/dashboard", tag: message.tag });
  let delivered = 0;
  const gone: string[] = [];
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload, { TTL: 12 * 3600, urgency: "normal" });
        delivered++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        /* 404 and 410 mean the browser dropped the subscription; forget it. */
        if (status === 404 || status === 410) gone.push(sub.id);
        else console.error("Push failed:", status ?? (error instanceof Error ? error.message : error));
      }
    }),
  );
  if (gone.length) await db().delete(pushSubscriptions).where(inArray(pushSubscriptions.id, gone));
  return delivered;
}

/**
 * Pushes the student's unread reminders from the last day that have not been
 * pushed yet: one notification each, or a single summary when there are many.
 */
export async function pushNewReminders(userId: string): Promise<number> {
  if (!pushReady()) return 0;
  const since = new Date(Date.now() - 24 * 3600_000);
  const pending = await db()
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.pushedAt), isNull(notifications.readAt), gte(notifications.createdAt, since)))
    .limit(10);
  if (pending.length === 0) return 0;

  let delivered = 0;
  if (pending.length <= 3) {
    for (const n of pending) delivered += await sendPush(userId, { title: n.title, body: n.body, url: n.href, tag: n.dedupeKey });
  } else {
    delivered = await sendPush(userId, {
      title: `${pending.length} reminders for today`,
      body: pending
        .slice(0, 4)
        .map((n) => n.title)
        .join("\n"),
      url: "/notifications",
      tag: "daily-summary",
    });
  }
  /* Marked even when no device took it, so old reminders never arrive late in a burst. */
  await db()
    .update(notifications)
    .set({ pushedAt: new Date() })
    .where(inArray(notifications.id, pending.map((n) => n.id)));
  return delivered;
}
