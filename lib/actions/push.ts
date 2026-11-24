"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { db } from "@/lib/db";
import { pushSubscriptions } from "@/lib/db/schema";
import { pushReady, sendPush } from "@/lib/push";
import { rateLimit } from "@/lib/rate-limit";

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(1000).startsWith("https://"),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
  userAgent: z.string().max(300).optional(),
});

/** Saves this browser's push subscription. An endpoint belongs to one device, so it moves to whoever signed in last. */
export const savePushSubscription = authed(subscriptionSchema, async (user, input) => {
  if (!pushReady()) throw new ActionError("Push notifications are not set up on this Northstar yet.");
  await db()
    .insert(pushSubscriptions)
    .values({ userId: user.id, endpoint: input.endpoint, p256dh: input.keys.p256dh, auth: input.keys.auth, userAgent: input.userAgent ?? null })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId: user.id, p256dh: input.keys.p256dh, auth: input.keys.auth, userAgent: input.userAgent ?? null },
    });
});

export const removePushSubscription = authed(z.object({ endpoint: z.string().max(1000) }), async (user, { endpoint }) => {
  await db().delete(pushSubscriptions).where(and(eq(pushSubscriptions.endpoint, endpoint), eq(pushSubscriptions.userId, user.id)));
});

export const sendTestPush = authed(z.object({}), async (user) => {
  if (!(await rateLimit(`push:test:${user.id}`, 5, 3600))) throw new ActionError("Too many test notifications. Try again in a little while.");
  const delivered = await sendPush(user.id, {
    title: "Reminders are on",
    body: "This is how Northstar will remind you about tasks, deadlines and exams.",
    url: "/tasks",
    tag: "test",
  });
  if (delivered === 0) throw new ActionError("No device received it. Turn notifications off and on again on this device.");
  return { delivered };
});
