import "server-only";
import type { z } from "zod";
import { getUser, type CurrentUser } from "@/lib/auth/guard";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

/** Thrown inside an action to return a message the user should see. */
export class ActionError extends Error {}

/**
 * Wraps a server action so that every mutation
 *  1. requires a valid session (never trusts the client for identity),
 *  2. validates its input against a zod schema, and
 *  3. returns a typed result instead of throwing across the network.
 */
export function authed<S extends z.ZodType, T>(
  schema: S,
  handler: (user: CurrentUser, input: z.infer<S>) => Promise<T>,
) {
  return async (raw: z.input<S>): Promise<ActionResult<T>> => {
    const user = await getUser();
    if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };

    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return { ok: false, error: issue?.message ?? "Some of the details are not valid." };
    }

    try {
      return { ok: true, data: await handler(user, parsed.data) };
    } catch (error) {
      if (error instanceof ActionError) return { ok: false, error: error.message };
      console.error("Action failed:", error);
      return { ok: false, error: "Something went wrong on our side. Please try again." };
    }
  };
}
