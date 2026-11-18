"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/action";
import { db } from "@/lib/db";
import { whiteboards } from "@/lib/db/schema";

export const deleteWhiteboard = authed(z.object({ id: z.string().uuid() }), async (user, { id }) => {
  await db().delete(whiteboards).where(and(eq(whiteboards.id, id), eq(whiteboards.userId, user.id)));
  revalidatePath("/whiteboard", "layout");
});
