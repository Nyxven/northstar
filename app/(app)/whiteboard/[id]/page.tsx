import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Board } from "@/components/whiteboard/board";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getBoard } from "@/lib/boards";
import { boardFonts } from "../fonts";

export const metadata: Metadata = { title: "Whiteboard" };

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const board = await getBoard(user.id, id);
  if (!board) notFound();
  return <Board key={board.id} initial={board} fontClass={boardFonts} />;
}
