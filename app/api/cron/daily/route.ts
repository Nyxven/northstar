import { timingSafeEqual } from "node:crypto";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getUserById } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { notifications, profiles } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email";
import { appUrl, env, integrations } from "@/lib/env";
import { runMonitor } from "@/lib/monitor";
import { pushNewReminders, pushReady } from "@/lib/push";
import { pruneRateLimits } from "@/lib/rate-limit";
import { pruneOldNotifications, syncReminders } from "@/lib/reminders";
import { runDeadlineTracker } from "@/lib/tracker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function authorized(request: Request) {
  const secret = env().CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Daily job (Vercel Cron, see vercel.json; 22:00 UTC is 6 AM in Manila):
 *  1. check official sources for new admissions and scholarship updates,
 *     including the followed KOLEHIYO UPDATES Facebook group,
 *  2. check every school's application period (the deadline tracker),
 *  3. create due reminders for every onboarded student, using tracked dates
 *     where the student has not entered their own,
 *  4. push new reminders to students' devices and email a digest to those
 *     who opted in (when those are set up),
 *  5. tidy old notifications and rate-limit rows.
 * Each step is isolated so one failure never blocks the others.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const report: Record<string, unknown> = {};

  try {
    report.monitor = await runMonitor("cron");
  } catch (error) {
    console.error("Daily monitor failed:", error);
    report.monitor = { error: error instanceof Error ? error.message : "failed" };
  }

  try {
    report.tracker = await runDeadlineTracker({ budgetMs: 110_000 });
  } catch (error) {
    console.error("Deadline tracker failed:", error);
    report.tracker = { error: error instanceof Error ? error.message : "failed" };
  }

  let reminders = 0;
  let emailed = 0;
  let pushed = 0;
  try {
    const students = await db().select({ id: profiles.userId }).from(profiles).where(isNotNull(profiles.onboardedAt));
    for (const { id } of students) {
      try {
        const user = await getUserById(id);
        if (!user) continue;
        const created = await syncReminders(user);
        reminders += created;
        if (pushReady()) pushed += await pushNewReminders(id).catch((error: unknown) => (console.error("Push failed for a user:", error), 0));
        if (created > 0 && user.notificationPrefs.email && integrations().email) {
          const pending = await db()
            .select()
            .from(notifications)
            .where(and(eq(notifications.userId, id), isNull(notifications.emailedAt), isNull(notifications.readAt)))
            .limit(8);
          if (pending.length > 0) {
            const sent = await sendEmail({
              to: user.email,
              subject: `Northstar: ${pending.length === 1 ? pending[0]?.title : `${pending.length} reminders for today`}`,
              heading: "Here is what needs your attention",
              lines: pending.map((n) => `• ${n.title}${n.body ? ` (${n.body})` : ""}`),
              action: { label: "Open Northstar", url: `${appUrl()}/dashboard` },
            });
            if (sent) {
              emailed++;
              for (const n of pending) await db().update(notifications).set({ emailedAt: new Date() }).where(eq(notifications.id, n.id));
            }
          }
        }
      } catch (error) {
        console.error("Reminder sync failed for a user:", error);
      }
    }
  } catch (error) {
    console.error("Reminder pass failed:", error);
  }
  report.reminders = reminders;
  report.emailed = emailed;
  report.pushed = pushed;

  await Promise.allSettled([pruneOldNotifications(), pruneRateLimits()]);
  return NextResponse.json({ ok: true, ...report });
}
