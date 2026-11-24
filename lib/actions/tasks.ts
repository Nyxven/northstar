"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { PRIORITY_VALUES, RECURRENCE_VALUES, TASK_CATEGORIES } from "@/lib/constants";
import { addDays, addMonths, isYmd } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, tasks } from "@/lib/db/schema";

const uuid = z.string().uuid();
const ymd = z.string().refine(isYmd, "Choose a valid date.");

const taskSchema = z.object({
  id: uuid.optional(),
  title: z.string().trim().min(1, "Give the task a title.").max(160, "Keep the title under 160 characters."),
  description: z.string().trim().max(2000).nullable().optional(),
  dueDate: ymd.nullable().optional(),
  priority: z.enum(PRIORITY_VALUES),
  category: z.enum(TASK_CATEGORIES),
  recurrence: z.enum(RECURRENCE_VALUES),
  /** Days before the due date to remind; null is on the day, -1 is never. */
  remindDays: z.number().int().min(-1).max(14).nullable().optional(),
  applicationId: uuid.nullable().optional(),
});

export const saveTask = authed(taskSchema, async (user, input) => {
  if (input.recurrence !== "none" && !input.dueDate) {
    throw new ActionError("Repeating tasks need a due date to repeat from.");
  }
  let applicationId: string | null = null;
  if (input.applicationId) {
    const owned = await db()
      .select({ id: applications.id })
      .from(applications)
      .where(and(eq(applications.id, input.applicationId), eq(applications.userId, user.id)))
      .limit(1);
    if (!owned[0]) throw new ActionError("That application no longer exists.");
    applicationId = input.applicationId;
  }

  const values = {
    title: input.title,
    description: input.description || null,
    dueDate: input.dueDate ?? null,
    priority: input.priority,
    category: input.category,
    recurrence: input.recurrence,
    ...(input.remindDays !== undefined ? { remindDays: input.remindDays } : {}),
    applicationId,
  };

  if (input.id) {
    await db()
      .update(tasks)
      .set(values)
      .where(and(eq(tasks.id, input.id), eq(tasks.userId, user.id)));
  } else {
    await db().insert(tasks).values({ ...values, userId: user.id });
  }
  revalidatePath("/", "layout");
});

/**
 * Completing a repeating task schedules its next occurrence, counted from
 * the later of its due date and today so a late task never spawns a backlog.
 */
export const toggleTask = authed(z.object({ id: uuid, done: z.boolean() }), async (user, { id, done }) => {
  const updated = await db()
    .update(tasks)
    .set({ completedAt: done ? new Date() : null })
    .where(and(eq(tasks.id, id), eq(tasks.userId, user.id)))
    .returning();
  const task = updated[0];
  if (!task) throw new ActionError("That task no longer exists.");

  if (done && task.recurrence !== "none" && task.dueDate) {
    const base = task.dueDate > user.today ? task.dueDate : user.today;
    const next =
      task.recurrence === "daily" ? addDays(base, 1) : task.recurrence === "weekly" ? addDays(base, 7) : addMonths(base, 1);
    await db().insert(tasks).values({
      userId: user.id,
      title: task.title,
      description: task.description,
      dueDate: next,
      priority: task.priority,
      category: task.category,
      recurrence: task.recurrence,
      remindDays: task.remindDays,
      applicationId: task.applicationId,
    });
    /* The finished copy stops repeating so un-checking it cannot create duplicates. */
    await db().update(tasks).set({ recurrence: "none" }).where(eq(tasks.id, task.id));
  }
  revalidatePath("/", "layout");
});

export const deleteTask = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, user.id)));
  revalidatePath("/", "layout");
});
