"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { EVENT_KIND_VALUES } from "@/lib/constants";
import { isYmd } from "@/lib/dates";
import { db } from "@/lib/db";
import { events, subjects } from "@/lib/db/schema";

const uuid = z.string().uuid();
const time = z
  .string()
  .nullable()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Choose a valid time.");

const eventSchema = z.object({
  id: uuid.optional(),
  title: z.string().trim().min(1, "Give the event a title.").max(160),
  kind: z.enum(EVENT_KIND_VALUES),
  day: z.string().refine(isYmd, "Choose a valid date."),
  startTime: time,
  endTime: time,
  notes: z.string().trim().max(2000).nullable().optional(),
  subjectId: uuid.nullable().optional(),
});

export const saveEvent = authed(eventSchema, async (user, input) => {
  if (input.startTime && input.endTime && input.endTime <= input.startTime) {
    throw new ActionError("The end time must be after the start time.");
  }
  let subjectId: string | null = null;
  if (input.subjectId) {
    const owned = await db()
      .select({ id: subjects.id })
      .from(subjects)
      .where(and(eq(subjects.id, input.subjectId), eq(subjects.userId, user.id)))
      .limit(1);
    if (!owned[0]) throw new ActionError("That subject no longer exists.");
    subjectId = input.subjectId;
  }
  const values = {
    title: input.title,
    kind: input.kind,
    day: input.day,
    startTime: input.startTime,
    endTime: input.startTime ? input.endTime : null,
    notes: input.notes || null,
    subjectId,
  };
  if (input.id) {
    const updated = await db()
      .update(events)
      .set(values)
      .where(and(eq(events.id, input.id), eq(events.userId, user.id)))
      .returning({ id: events.id });
    if (!updated[0]) throw new ActionError("That event no longer exists.");
  } else {
    await db().insert(events).values({ ...values, userId: user.id });
  }
  revalidatePath("/", "layout");
});

export const deleteEvent = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(events).where(and(eq(events.id, id), eq(events.userId, user.id)));
  revalidatePath("/", "layout");
});
