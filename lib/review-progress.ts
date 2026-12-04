import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { reviewProgress } from "@/lib/db/schema";
import type { ReviewStatus } from "@/lib/review";

export type ProgressRow = {
  itemKey: string;
  track: string;
  status: ReviewStatus;
  note: string | null;
  url: string | null;
  name: string | null;
  subjectKey: string | null;
  sectionKey: string | null;
  updatedAt: string;
};

export async function getReviewProgress(userId: string): Promise<ProgressRow[]> {
  const rows = await db().select().from(reviewProgress).where(eq(reviewProgress.userId, userId)).orderBy(reviewProgress.createdAt);
  return rows.map((r) => ({
    itemKey: r.itemKey,
    track: r.track,
    status: r.status as ReviewStatus,
    note: r.note,
    url: r.url,
    name: r.name,
    subjectKey: r.subjectKey,
    sectionKey: r.sectionKey,
    updatedAt: r.updatedAt.toISOString(),
  }));
}
