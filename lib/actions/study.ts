"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import type { CurrentUser } from "@/lib/auth/guard";
import { SUBJECT_COLORS, TOPIC_STATUS_VALUES } from "@/lib/constants";
import { db } from "@/lib/db";
import { studySessions, subjects, tasks, topics } from "@/lib/db/schema";
import { recordStudySession } from "@/lib/study";

const uuid = z.string().uuid();

async function ownSubject(user: CurrentUser, subjectId: string | null | undefined) {
  if (!subjectId) return null;
  const rows = await db()
    .select({ id: subjects.id })
    .from(subjects)
    .where(and(eq(subjects.id, subjectId), eq(subjects.userId, user.id)))
    .limit(1);
  if (!rows[0]) throw new ActionError("That subject no longer exists.");
  return subjectId;
}

async function ownTopic(user: CurrentUser, topicId: string | null | undefined) {
  if (!topicId) return null;
  const rows = await db()
    .select({ id: topics.id })
    .from(topics)
    .where(and(eq(topics.id, topicId), eq(topics.userId, user.id)))
    .limit(1);
  return rows[0] ? topicId : null;
}

async function ownTask(user: CurrentUser, taskId: string | null | undefined) {
  if (!taskId) return null;
  const rows = await db()
    .select({ id: tasks.id })
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, user.id)))
    .limit(1);
  return rows[0] ? taskId : null;
}

const sessionSchema = z.object({
  kind: z.enum(["pomodoro", "manual"]),
  minutes: z.number().min(1, "Log at least 1 minute.").max(600, "A single session can be at most 10 hours."),
  subjectId: uuid.nullable().optional(),
  topicId: uuid.nullable().optional(),
  taskId: uuid.nullable().optional(),
  note: z.string().trim().max(300).nullable().optional(),
});

export const logStudySession = authed(sessionSchema, async (user, input) => {
  const result = await recordStudySession(user, {
    ...input,
    subjectId: await ownSubject(user, input.subjectId),
    topicId: await ownTopic(user, input.topicId),
    taskId: await ownTask(user, input.taskId),
  });
  revalidatePath("/", "layout");
  return result;
});

export const deleteStudySession = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(studySessions).where(and(eq(studySessions.id, id), eq(studySessions.userId, user.id)));
  revalidatePath("/", "layout");
});

const subjectSchema = z.object({
  id: uuid.optional(),
  name: z.string().trim().min(1, "Give the subject a name.").max(60),
  color: z.enum(SUBJECT_COLORS),
});

export const saveSubject = authed(subjectSchema, async (user, input) => {
  if (input.id) {
    await db()
      .update(subjects)
      .set({ name: input.name, color: input.color })
      .where(and(eq(subjects.id, input.id), eq(subjects.userId, user.id)));
  } else {
    await db().insert(subjects).values({ userId: user.id, name: input.name, color: input.color });
  }
  revalidatePath("/study");
});

export const deleteSubject = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(subjects).where(and(eq(subjects.id, id), eq(subjects.userId, user.id)));
  revalidatePath("/study");
});

const topicSchema = z.object({
  subjectId: uuid,
  name: z.string().trim().min(1, "Give the topic a name.").max(100),
});

export const addTopic = authed(topicSchema, async (user, input) => {
  await ownSubject(user, input.subjectId);
  await db().insert(topics).values({ userId: user.id, subjectId: input.subjectId, name: input.name });
  revalidatePath("/study");
});

export const setTopicStatus = authed(
  z.object({ id: uuid, status: z.enum(TOPIC_STATUS_VALUES) }),
  async (user, { id, status }) => {
    await db().update(topics).set({ status }).where(and(eq(topics.id, id), eq(topics.userId, user.id)));
    revalidatePath("/study");
  },
);

export const deleteTopic = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(topics).where(and(eq(topics.id, id), eq(topics.userId, user.id)));
  revalidatePath("/study");
});
