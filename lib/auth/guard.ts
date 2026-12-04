import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { profiles, users } from "@/lib/db/schema";
import { DEFAULT_NOTIFICATION_PREFS, DEFAULT_POMODORO } from "@/lib/constants";
import { isValidTimezone, todayIn } from "@/lib/dates";
import { passwordStamp } from "./password";
import { readSession } from "./session";

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string;
  timezone: string;
  onboarded: boolean;
  profile: typeof profiles.$inferSelect;
  pomodoro: typeof DEFAULT_POMODORO;
  notificationPrefs: typeof DEFAULT_NOTIFICATION_PREFS;
  /** Today's calendar date in the user's timezone. */
  today: string;
};

/**
 * Resolves the signed-in user for this request. The session cookie alone is
 * not trusted: the account must still exist and the password must not have
 * changed since the session was issued.
 */
export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  return loadUser(session.uid, session.stamp);
});

/** For trusted server jobs (the daily cron) that act on behalf of every student. */
export async function getUserById(id: string): Promise<CurrentUser | null> {
  return loadUser(id, null);
}

async function loadUser(id: string, stamp: string | null): Promise<CurrentUser | null> {
  const rows = await db()
    .select({ user: users, profile: profiles })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, id))
    .limit(1);
  const row = rows[0];
  if (!row || (stamp !== null && passwordStamp(row.user.passwordHash) !== stamp)) return null;

  let profile = row.profile;
  if (!profile) {
    const inserted = await db()
      .insert(profiles)
      .values({ userId: row.user.id })
      .onConflictDoNothing()
      .returning();
    profile =
      inserted[0] ??
      (await db().select().from(profiles).where(eq(profiles.userId, row.user.id)).limit(1))[0] ??
      null;
    if (!profile) return null;
  }

  const timezone = isValidTimezone(profile.timezone) ? profile.timezone : "Asia/Manila";
  return {
    id: row.user.id,
    email: row.user.email,
    displayName: profile.displayName,
    timezone,
    onboarded: Boolean(profile.onboardedAt),
    profile,
    pomodoro: { ...DEFAULT_POMODORO, ...(profile.pomodoro ?? {}) },
    notificationPrefs: { ...DEFAULT_NOTIFICATION_PREFS, ...(profile.notificationPrefs ?? {}) },
    today: todayIn(timezone),
  };
}

/** For pages: sends signed-out visitors to the login screen. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getUser();
  /* "expired" lets the proxy clear a cookie that is still signed but no longer
     matches an account (deleted, or password changed elsewhere); without it the
     proxy would bounce the visitor straight back here. */
  if (!user) redirect("/login?expired=1");
  return user;
}

/** For the main app: also makes sure onboarding has been completed. */
export async function requireOnboardedUser(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.onboarded) redirect("/onboarding");
  return user;
}
