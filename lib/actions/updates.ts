"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { db } from "@/lib/db";
import { announcementStates } from "@/lib/db/schema";
import { monitorReady, runMonitor } from "@/lib/monitor";
import { rateLimit } from "@/lib/rate-limit";

const uuid = z.string().uuid();

export const setAnnouncementState = authed(
  z.object({ id: uuid, saved: z.boolean().optional(), read: z.boolean().optional() }),
  async (user, input) => {
    const set: { saved?: boolean; readAt?: Date | null } = {};
    if (input.saved !== undefined) set.saved = input.saved;
    if (input.read !== undefined) set.readAt = input.read ? new Date() : null;
    await db()
      .insert(announcementStates)
      .values({ userId: user.id, announcementId: input.id, saved: input.saved ?? false, readAt: input.read ? new Date() : null })
      .onConflictDoUpdate({ target: [announcementStates.userId, announcementStates.announcementId], set });
    revalidatePath("/updates");
    revalidatePath("/dashboard");
  },
);

export const markAllAnnouncementsRead = authed(z.object({ ids: z.array(uuid).max(200) }), async (user, { ids }) => {
  if (ids.length === 0) return;
  const now = new Date();
  await db()
    .insert(announcementStates)
    .values(ids.map((id) => ({ userId: user.id, announcementId: id, readAt: now })))
    .onConflictDoUpdate({ target: [announcementStates.userId, announcementStates.announcementId], set: { readAt: now } });
  revalidatePath("/updates");
  revalidatePath("/dashboard");
});

/** On-demand check. The feed is shared by everyone, so this is limited across all accounts too. */
export const checkForUpdates = authed(z.object({}), async (user) => {
  if (!monitorReady()) throw new ActionError("Web search is not connected (TAVILY_API_KEY), so updates cannot be checked right now.");
  if (!(await rateLimit("monitor:manual:global", 1, 3 * 3600)) || !(await rateLimit(`monitor:manual:${user.id}`, 2, 86_400))) {
    throw new ActionError("Updates were checked recently. The next automatic check runs daily; please try again later.");
  }
  const stats = await runMonitor("manual");
  revalidatePath("/updates");
  return stats;
});
