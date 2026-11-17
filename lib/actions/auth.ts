"use server";

import { randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { getUser } from "@/lib/auth/guard";
import { PASSWORD_MAX, PASSWORD_MIN, hashPassword, passwordStamp, sha256, verifyPassword } from "@/lib/auth/password";
import { clearSession, createSession } from "@/lib/auth/session";
import { isValidTimezone } from "@/lib/dates";
import { db } from "@/lib/db";
import { passwordResetTokens, profiles, users } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email";
import { appUrl, integrations } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(254);
const password = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters for your password.`)
  .max(PASSWORD_MAX, `Passwords can be at most ${PASSWORD_MAX} characters.`);

const fail = (error: string): ActionResult<never> => ({ ok: false, error });

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Some of the details are not valid.";
}

const signupSchema = z.object({
  name: z.string().trim().min(1, "Tell us what to call you.").max(40, "Keep your name under 40 characters."),
  email,
  password,
  timezone: z.string().max(64).optional(),
});

export async function signup(raw: z.input<typeof signupSchema>): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  if (!(await rateLimit(`signup:${await clientIp()}`, 8, 3600))) {
    return fail("Too many sign-up attempts from this network. Please try again in an hour.");
  }

  const { name, email: address, password: plain, timezone } = parsed.data;
  const passwordHash = await hashPassword(plain);
  const inserted = await db()
    .insert(users)
    .values({ email: address, passwordHash })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id });
  const created = inserted[0];
  if (!created) return fail("An account with this email already exists. Try signing in instead.");

  await db()
    .insert(profiles)
    .values({
      userId: created.id,
      displayName: name,
      timezone: timezone && isValidTimezone(timezone) ? timezone : "Asia/Manila",
    })
    .onConflictDoNothing();

  await createSession({ uid: created.id, stamp: passwordStamp(passwordHash) });
  return { ok: true, data: undefined };
}

const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(PASSWORD_MAX) });

export async function login(raw: z.input<typeof loginSchema>): Promise<ActionResult<{ onboarded: boolean }>> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const ip = await clientIp();
  const withinLimits =
    (await rateLimit(`login:ip:${ip}`, 20, 900)) && (await rateLimit(`login:email:${parsed.data.email}`, 8, 900));
  if (!withinLimits) return fail("Too many sign-in attempts. Please wait 15 minutes and try again.");

  const rows = await db()
    .select({ id: users.id, passwordHash: users.passwordHash, onboardedAt: profiles.onboardedAt })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.email, parsed.data.email))
    .limit(1);
  const user = rows[0];
  /* Verify against a dummy hash when the account is unknown so timing does not reveal which emails exist. */
  const valid = await verifyPassword(
    parsed.data.password,
    user?.passwordHash ?? "00000000000000000000000000000000:" + "0".repeat(128),
  );
  if (!user || !valid) return fail("That email and password do not match.");

  await createSession({ uid: user.id, stamp: passwordStamp(user.passwordHash) });
  return { ok: true, data: { onboarded: Boolean(user.onboardedAt) } };
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

const forgotSchema = z.object({ email });

/** Always reports success so the form cannot be used to discover registered emails. */
export async function requestPasswordReset(raw: z.input<typeof forgotSchema>): Promise<ActionResult> {
  const parsed = forgotSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  if (!integrations().email) {
    return fail("Password reset by email is not set up on this Northstar yet. Ask the site owner to configure email.");
  }
  if (!(await rateLimit(`reset:${await clientIp()}`, 5, 3600))) {
    return fail("Too many reset requests. Please try again in an hour.");
  }

  const rows = await db().select({ id: users.id }).from(users).where(eq(users.email, parsed.data.email)).limit(1);
  const user = rows[0];
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await db()
      .insert(passwordResetTokens)
      .values({ userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) });
    await sendEmail({
      to: parsed.data.email,
      subject: "Reset your Northstar password",
      heading: "Reset your password",
      lines: [
        "Someone asked to reset the password for your Northstar account. If that was you, use the button below within the next hour.",
        "If you did not ask for this, you can ignore this email and your password will stay the same.",
      ],
      action: { label: "Choose a new password", url: `${appUrl()}/reset-password?token=${token}` },
    });
  }
  return { ok: true, data: undefined };
}

const resetSchema = z.object({ token: z.string().min(20).max(200), password });

export async function resetPassword(raw: z.input<typeof resetSchema>): Promise<ActionResult> {
  const parsed = resetSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const tokenHash = sha256(parsed.data.token);
  const claimed = await db()
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, new Date()),
      ),
    )
    .returning({ userId: passwordResetTokens.userId });
  const row = claimed[0];
  if (!row) return fail("This reset link has expired or was already used. Request a new one.");

  const passwordHash = await hashPassword(parsed.data.password);
  await db().update(users).set({ passwordHash }).where(eq(users.id, row.userId));
  await createSession({ uid: row.userId, stamp: passwordStamp(passwordHash) });
  return { ok: true, data: undefined };
}

const changeSchema = z.object({ current: z.string().min(1, "Enter your current password.").max(PASSWORD_MAX), next: password });

export async function changePassword(raw: z.input<typeof changeSchema>): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return fail("Your session has expired. Please sign in again.");
  const parsed = changeSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  if (!(await rateLimit(`pwchange:${user.id}`, 6, 900))) return fail("Too many attempts. Please wait a few minutes.");

  const rows = await db().select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1);
  const stored = rows[0]?.passwordHash;
  if (!stored || !(await verifyPassword(parsed.data.current, stored))) return fail("Your current password is not correct.");

  const passwordHash = await hashPassword(parsed.data.next);
  await db().update(users).set({ passwordHash }).where(eq(users.id, user.id));
  /* Re-issue this device's session; every other session stops being valid. */
  await createSession({ uid: user.id, stamp: passwordStamp(passwordHash) });
  return { ok: true, data: undefined };
}

const deleteSchema = z.object({ password: z.string().min(1, "Enter your password to confirm.").max(PASSWORD_MAX) });

export async function deleteAccount(raw: z.input<typeof deleteSchema>): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return fail("Your session has expired. Please sign in again.");
  const parsed = deleteSchema.safeParse(raw);
  if (!parsed.success) return fail(firstIssue(parsed.error));

  const rows = await db().select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1);
  const stored = rows[0]?.passwordHash;
  if (!stored || !(await verifyPassword(parsed.data.password, stored))) return fail("That password is not correct.");

  const { deleteAllUserFiles } = await import("@/lib/storage");
  await deleteAllUserFiles(user.id);
  await db().delete(users).where(eq(users.id, user.id));
  await clearSession();
  return { ok: true, data: undefined };
}
