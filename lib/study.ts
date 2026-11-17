import "server-only";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { STREAK_MIN_MINUTES } from "@/lib/constants";
import { addDays, startOfWeek, todayIn, weekday } from "@/lib/dates";
import { db } from "@/lib/db";
import { studySessions, subjects, topics } from "@/lib/db/schema";

export type StudyOverview = {
  todayMinutes: number;
  weekMinutes: number;
  goalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  /** True once today already counts toward the streak. */
  todayCounts: boolean;
  /** Minutes per day for the last 26 weeks, oldest first, keyed by YYYY-MM-DD. */
  days: { date: string; minutes: number }[];
  week: { date: string; minutes: number }[];
  sessionsThisWeek: number;
};

/**
 * Streak rules, designed to reward consistency rather than long hours:
 *  - a day counts once at least STREAK_MIN_MINUTES are logged, no matter how
 *    much more is studied;
 *  - days the student did not plan to study (rest days) never break a streak;
 *  - today never breaks a streak until it is over.
 */
export function computeStreaks(totals: Map<string, number>, today: string, studyDays: number[]) {
  const planned = new Set(studyDays.length > 0 ? studyDays : [0, 1, 2, 3, 4, 5, 6]);
  const counts = (date: string) => (totals.get(date) ?? 0) >= STREAK_MIN_MINUTES;

  let current = 0;
  for (let i = 0; i < 400; i++) {
    const date = addDays(today, -i);
    if (counts(date)) current++;
    else if (i === 0 || !planned.has(weekday(date))) continue;
    else break;
  }

  const dates = [...totals.keys()].sort();
  const first = dates[0];
  let longest = 0;
  if (first) {
    let run = 0;
    for (let date = first; date <= today; date = addDays(date, 1)) {
      if (counts(date)) {
        run++;
        longest = Math.max(longest, run);
      } else if (planned.has(weekday(date)) && date !== today) {
        run = 0;
      }
    }
  }
  return { current, longest: Math.max(longest, current), todayCounts: counts(today) };
}

export async function getStudyOverview(user: CurrentUser): Promise<StudyOverview> {
  const since = addDays(user.today, -400);
  const rows = await db()
    .select({
      date: studySessions.localDate,
      minutes: sql<number>`sum(${studySessions.minutes})::int`,
      sessions: sql<number>`count(*)::int`,
    })
    .from(studySessions)
    .where(and(eq(studySessions.userId, user.id), gte(studySessions.localDate, since)))
    .groupBy(studySessions.localDate);

  const totals = new Map(rows.map((r) => [r.date, r.minutes]));
  const sessionCounts = new Map(rows.map((r) => [r.date, r.sessions]));
  const streaks = computeStreaks(totals, user.today, user.profile.studyDays);

  const weekStart = startOfWeek(user.today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, minutes: totals.get(date) ?? 0 };
  });

  const heatmapStart = addDays(startOfWeek(user.today), -7 * 25);
  const days: StudyOverview["days"] = [];
  for (let date = heatmapStart; date <= user.today; date = addDays(date, 1)) {
    days.push({ date, minutes: totals.get(date) ?? 0 });
  }

  return {
    todayMinutes: totals.get(user.today) ?? 0,
    weekMinutes: week.reduce((sum, d) => sum + d.minutes, 0),
    goalMinutes: user.profile.dailyGoalMinutes,
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    todayCounts: streaks.todayCounts,
    days,
    week,
    sessionsThisWeek: week.reduce((sum, d) => sum + (sessionCounts.get(d.date) ?? 0), 0),
  };
}

/** Shared by every feature that produces study time (timer, flashcards, quizzes). */
export async function recordStudySession(
  user: CurrentUser,
  input: {
    kind: "pomodoro" | "manual" | "flashcards" | "quiz";
    minutes: number;
    subjectId?: string | null;
    topicId?: string | null;
    taskId?: string | null;
    note?: string | null;
  },
) {
  const before = await getStudyOverview(user);
  const minutes = Math.max(1, Math.min(600, Math.round(input.minutes)));
  await db().insert(studySessions).values({
    userId: user.id,
    kind: input.kind,
    minutes,
    subjectId: input.subjectId ?? null,
    topicId: input.topicId ?? null,
    taskId: input.taskId ?? null,
    note: input.note ?? null,
    /* The calendar day in the student's own timezone, fixed at the moment the session ends. */
    localDate: todayIn(user.timezone),
  });

  const todayAfter = before.todayMinutes + minutes;
  return {
    minutes,
    todayMinutes: todayAfter,
    /** The session that first makes today count toward the streak. */
    streakExtended: !before.todayCounts && todayAfter >= STREAK_MIN_MINUTES,
    /** The session that first reaches the daily goal. */
    goalReached: before.todayMinutes < before.goalMinutes && todayAfter >= before.goalMinutes,
    streak: before.todayCounts || todayAfter < STREAK_MIN_MINUTES ? before.currentStreak : before.currentStreak + 1,
  };
}


export async function getSubjectsWithTopics(userId: string) {
  const [subjectRows, topicRows, totals] = await Promise.all([
    db().select().from(subjects).where(eq(subjects.userId, userId)).orderBy(subjects.createdAt),
    db().select().from(topics).where(eq(topics.userId, userId)).orderBy(topics.createdAt),
    db()
      .select({ subjectId: studySessions.subjectId, minutes: sql<number>`sum(${studySessions.minutes})::int` })
      .from(studySessions)
      .where(eq(studySessions.userId, userId))
      .groupBy(studySessions.subjectId),
  ]);
  const minutesBySubject = new Map(totals.map((t) => [t.subjectId, t.minutes]));
  return subjectRows.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    minutes: minutesBySubject.get(s.id) ?? 0,
    topics: topicRows.filter((t) => t.subjectId === s.id).map((t) => ({ id: t.id, name: t.name, status: t.status })),
  }));
}

export async function getRecentSessions(user: CurrentUser, limit = 30) {
  const rows = await db()
    .select({
      id: studySessions.id,
      kind: studySessions.kind,
      minutes: studySessions.minutes,
      localDate: studySessions.localDate,
      note: studySessions.note,
      subject: subjects.name,
      topic: topics.name,
    })
    .from(studySessions)
    .leftJoin(subjects, eq(subjects.id, studySessions.subjectId))
    .leftJoin(topics, eq(topics.id, studySessions.topicId))
    .where(eq(studySessions.userId, user.id))
    .orderBy(desc(studySessions.endedAt))
    .limit(limit);
  return rows;
}

/** Focus blocks completed today, for the timer page. */
export async function getTodayFocus(user: CurrentUser) {
  const rows = await db()
    .select({ sessions: sql<number>`count(*)::int`, minutes: sql<number>`coalesce(sum(${studySessions.minutes}), 0)::int` })
    .from(studySessions)
    .where(and(eq(studySessions.userId, user.id), eq(studySessions.localDate, user.today), eq(studySessions.kind, "pomodoro")));
  return { sessions: rows[0]?.sessions ?? 0, minutes: rows[0]?.minutes ?? 0 };
}
