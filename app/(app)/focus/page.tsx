import type { Metadata } from "next";
import { and, eq, isNull, sql } from "drizzle-orm";
import { FocusPage } from "@/components/timer/focus-page";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { subjects, tasks } from "@/lib/db/schema";
import { getTodayFocus } from "@/lib/study";

export const metadata: Metadata = { title: "Focus timer" };

export default async function FocusRoute() {
  const user = await requireOnboardedUser();
  const [subjectRows, taskRows, focus] = await Promise.all([
    db().select({ id: subjects.id, name: subjects.name }).from(subjects).where(eq(subjects.userId, user.id)).orderBy(subjects.name),
    db()
      .select({ id: tasks.id, title: tasks.title })
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), isNull(tasks.completedAt)))
      .orderBy(sql`${tasks.dueDate} asc nulls last`)
      .limit(30),
    getTodayFocus(user),
  ]);

  return (
    <>
      <PageHeader title="Focus timer" description="Work in focused blocks with real breaks in between." />
      <FocusPage subjects={subjectRows} tasks={taskRows} todaySessions={focus.sessions} todayMinutes={focus.minutes} />
    </>
  );
}
