import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { whiteboards } from "@/lib/db/schema";

export async function listBoards(userId: string) {
  return db()
    .select({
      id: whiteboards.id,
      title: whiteboards.title,
      updatedAt: whiteboards.updatedAt,
      questions: sql<number>`jsonb_array_length(${whiteboards.sections})`,
      firstQuestion: sql<string | null>`${whiteboards.sections} -> 0 ->> 'question'`,
    })
    .from(whiteboards)
    .where(and(eq(whiteboards.userId, userId), sql`jsonb_array_length(${whiteboards.sections}) > 0`))
    .orderBy(desc(whiteboards.updatedAt))
    .limit(60);
}

export async function getBoard(userId: string, id: string) {
  const rows = await db()
    .select({ id: whiteboards.id, title: whiteboards.title, sections: whiteboards.sections })
    .from(whiteboards)
    .where(and(eq(whiteboards.id, id), eq(whiteboards.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}
