"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/action";
import { db } from "@/lib/db";
import { conversations } from "@/lib/db/schema";

export const deleteConversation = authed(z.object({ id: z.string().uuid() }), async (user, { id }) => {
  await db().delete(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, user.id)));
  revalidatePath("/assistant");
});

export const renameConversation = authed(
  z.object({ id: z.string().uuid(), title: z.string().trim().min(1).max(80) }),
  async (user, { id, title }) => {
    await db().update(conversations).set({ title }).where(and(eq(conversations.id, id), eq(conversations.userId, user.id)));
    revalidatePath("/assistant");
  },
);
