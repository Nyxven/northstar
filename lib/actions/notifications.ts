"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/action";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";

export const markNotificationRead = authed(z.object({ id: z.string().uuid() }), async (user, { id }) => {
  await db()
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, id), eq(notifications.userId, user.id), isNull(notifications.readAt)));
  revalidatePath("/", "layout");
});

export const markAllNotificationsRead = authed(z.object({}), async (user) => {
  await db()
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
  revalidatePath("/", "layout");
});

export const clearNotifications = authed(z.object({}), async (user) => {
  await db().delete(notifications).where(eq(notifications.userId, user.id));
  revalidatePath("/", "layout");
});
