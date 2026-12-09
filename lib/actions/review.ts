"use server";

import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import { db } from "@/lib/db";
import { reviewProgress } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { readXlsx } from "@/lib/xlsx";
import {
  IMPORTED,
  KNOWN_KEYS,
  REVIEW_STATUS_VALUES,
  REVIEW_TRACKS,
  isKnownSection,
  matchMocks,
  matchRows,
  normalizeName,
  parsePasted,
  parseSheetLink,
  parseSheetMocks,
  parseSheetRows,
} from "@/lib/review";

const track = z.enum(REVIEW_TRACKS.map((t) => t.key) as [string, ...string[]]);
const itemKey = z.string().min(3).max(200);
const status = z.enum(REVIEW_STATUS_VALUES);
const link = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Use a full link that starts with https://.");

function checkKey(trackKey: string, key: string) {
  if (KNOWN_KEYS.has(key) ? key.startsWith(`${trackKey}/`) : /^custom:[0-9a-f-]{36}$/.test(key)) return;
  throw new ActionError("That topic isn't in this tracker.");
}

async function ownCustom(userId: string, key: string) {
  if (!key.startsWith("custom:")) return;
  const rows = await db()
    .select({ id: reviewProgress.id })
    .from(reviewProgress)
    .where(and(eq(reviewProgress.userId, userId), eq(reviewProgress.itemKey, key)))
    .limit(1);
  if (!rows[0]) throw new ActionError("That topic no longer exists.");
}

export const setReviewStatus = authed(z.object({ track, itemKey, status }), async (user, input) => {
  checkKey(input.track, input.itemKey);
  await ownCustom(user.id, input.itemKey);
  await db()
    .insert(reviewProgress)
    .values({ userId: user.id, track: input.track, itemKey: input.itemKey, status: input.status })
    .onConflictDoUpdate({ target: [reviewProgress.userId, reviewProgress.itemKey], set: { status: input.status, updatedAt: new Date() } });
  revalidatePath("/review");
});

export const saveReviewDetails = authed(
  z.object({ track, itemKey, note: z.string().trim().max(500), url: link, name: z.string().trim().max(120).optional() }),
  async (user, input) => {
    checkKey(input.track, input.itemKey);
    await ownCustom(user.id, input.itemKey);
    const custom = input.itemKey.startsWith("custom:");
    if (custom && input.name !== undefined && !input.name) throw new ActionError("Give the topic a name.");
    const values = {
      note: input.note || null,
      url: input.url || null,
      ...(custom && input.name ? { name: input.name } : {}),
    };
    await db()
      .insert(reviewProgress)
      .values({ userId: user.id, track: input.track, itemKey: input.itemKey, ...values })
      .onConflictDoUpdate({ target: [reviewProgress.userId, reviewProgress.itemKey], set: { ...values, updatedAt: new Date() } });
    revalidatePath("/review");
  },
);

export const addReviewTopic = authed(
  z.object({ track, subjectKey: z.string().max(60), sectionKey: z.string().max(80), name: z.string().trim().min(1, "Give the topic a name.").max(120), url: link }),
  async (user, input) => {
    if (!isKnownSection(input.track, input.subjectKey, input.sectionKey)) throw new ActionError("That section isn't in this tracker.");
    const count = await db()
      .select({ n: sql<number>`count(*)::int` })
      .from(reviewProgress)
      .where(and(eq(reviewProgress.userId, user.id), sql`${reviewProgress.itemKey} like 'custom:%'`));
    if ((count[0]?.n ?? 0) >= 500) throw new ActionError("You've reached 500 added topics.");
    await db().insert(reviewProgress).values({
      userId: user.id,
      track: input.track,
      itemKey: `custom:${randomUUID()}`,
      name: input.name,
      url: input.url || null,
      subjectKey: input.subjectKey,
      sectionKey: input.sectionKey,
    });
    revalidatePath("/review");
  },
);

export const deleteReviewTopic = authed(z.object({ itemKey: z.string().regex(/^custom:[0-9a-f-]{36}$/) }), async (user, input) => {
  await db().delete(reviewProgress).where(and(eq(reviewProgress.userId, user.id), eq(reviewProgress.itemKey, input.itemKey)));
  revalidatePath("/review");
});

const MAX_SHEET_BYTES = 2_000_000;
const MAX_XLSX_BYTES = 8_000_000;

/** Reads every tab of a shared Google Sheet. */
async function fetchSheet(linkText: string): Promise<string[][]> {
  const parsed = parseSheetLink(linkText);
  if (!parsed) throw new ActionError("That doesn't look like a Google Sheets link.");
  /* Only ever Google's own export endpoint, built from the ID; the link itself is never fetched. */
  const url = `https://docs.google.com/spreadsheets/d/${parsed.id}/export?format=xlsx`;
  let res: Response;
  try {
    res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000), cache: "no-store" });
  } catch {
    throw new ActionError("Couldn't reach Google Sheets. Try again, or copy the cells and paste them instead.");
  }
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.includes("spreadsheetml")) {
    throw new ActionError(
      "This sheet is private, so Northstar can't open it. In Google Sheets choose Share, set General access to \"Anyone with the link\", then try again. Or select the cells, copy them and paste them here.",
    );
  }
  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_XLSX_BYTES) throw new ActionError("That sheet is too large to import.");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_XLSX_BYTES) throw new ActionError("That sheet is too large to import.");
  try {
    return readXlsx(buf).flatMap((sheet) => sheet.rows);
  } catch {
    throw new ActionError("Couldn't read that sheet. Copy the cells and paste them instead.");
  }
}

const MAX_CUSTOM = 500;

export const importReviewSheet = authed(
  z.object({
    track,
    link: z.string().trim().max(500).optional(),
    text: z.string().max(MAX_SHEET_BYTES).optional(),
    addUnmatched: z.boolean().default(false),
    addMocks: z.boolean().default(false),
    apply: z.boolean().default(false),
  }),
  async (user, input) => {
    if (!input.link && !input.text?.trim()) throw new ActionError("Paste a Google Sheets link or the copied cells.");
    if (input.link && !(await rateLimit(`review:import:${user.id}`, 20, 3600))) throw new ActionError("Too many imports. Try again in a little while.");
    const table = input.link ? await fetchSheet(input.link) : parsePasted(input.text ?? "");
    const rows = parseSheetRows(table);
    const mocks = matchMocks(parseSheetMocks(table), input.track);
    if (rows.length === 0 && mocks.length === 0) {
      throw new ActionError("No topics with a status were found. Each topic needs a status beside it, like \"Finished\" or \"Haven't Started\".");
    }
    const { matched, unmatched } = matchRows(rows, input.track);

    /* Topics and mock exams added by an earlier import aren't added again, so overlapping sheets can be imported one after another. */
    const existing = await db()
      .select({ name: reviewProgress.name, url: reviewProgress.url, subjectKey: reviewProgress.subjectKey })
      .from(reviewProgress)
      .where(and(eq(reviewProgress.userId, user.id), sql`${reviewProgress.itemKey} like 'custom:%'`));
    const haveUrls = new Set(existing.map((r) => r.url).filter(Boolean));
    const haveImported = new Set(existing.filter((r) => r.subjectKey === IMPORTED && r.name).map((r) => normalizeName(r.name!)));
    const newMocks = mocks.filter((m) => !haveUrls.has(m.url));
    const newUnmatched = unmatched.filter((u) => !haveImported.has(normalizeName(u.name)));

    const preview = {
      /* Headings and repeated rows are left out of the count. */
      found: matched.length + unmatched.length,
      matched: matched.length,
      finished: matched.filter((m) => m.status === "finished").length,
      unmatched: newUnmatched.slice(0, 50).map((u) => u.name),
      unmatchedCount: newUnmatched.length,
      mocks: newMocks.slice(0, 50).map((m) => m.name),
      mockCount: newMocks.length,
    };
    if (!input.apply) return preview;

    /* "Haven't started" in a sheet never undoes progress already recorded here, so several sheets can be imported in turn. */
    const progressed = matched.filter((m) => m.status !== "not_started");
    const fresh = matched.filter((m) => m.status === "not_started");
    if (progressed.length) {
      await db()
        .insert(reviewProgress)
        .values(progressed.map((m) => ({ userId: user.id, track: input.track, itemKey: m.itemKey, status: m.status })))
        .onConflictDoUpdate({
          target: [reviewProgress.userId, reviewProgress.itemKey],
          set: { status: sql`excluded.status`, updatedAt: new Date() },
        });
    }
    if (fresh.length) {
      await db()
        .insert(reviewProgress)
        .values(fresh.map((m) => ({ userId: user.id, track: input.track, itemKey: m.itemKey, status: m.status })))
        .onConflictDoNothing({ target: [reviewProgress.userId, reviewProgress.itemKey] });
    }

    let room = Math.max(0, MAX_CUSTOM - existing.length);
    if (input.addMocks && newMocks.length && room) {
      /* Each mock exam is the student's own link, under "Mock exams" in its subject. */
      const add = newMocks.slice(0, room);
      room -= add.length;
      await db()
        .insert(reviewProgress)
        .values(
          add.map((m) => ({
            userId: user.id,
            track: input.track,
            itemKey: `custom:${randomUUID()}`,
            name: m.name,
            status: "not_started" as const,
            url: m.url,
            subjectKey: m.subjectKey,
            sectionKey: m.sectionKey,
          })),
        );
    }
    if (input.addUnmatched && newUnmatched.length && room) {
      /* Topics the coverage doesn't have go to a "From your sheet" group of their own. */
      await db()
        .insert(reviewProgress)
        .values(
          newUnmatched.slice(0, Math.min(200, room)).map((u) => ({
            userId: user.id,
            track: input.track,
            itemKey: `custom:${randomUUID()}`,
            name: u.name.slice(0, 120),
            status: u.status,
            url: u.url && u.url.length <= 500 ? u.url : null,
            subjectKey: IMPORTED,
            sectionKey: IMPORTED,
          })),
        );
    }
    revalidatePath("/review");
    return preview;
  },
);
