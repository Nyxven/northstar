import type { Metadata } from "next";
import { WhiteboardHome } from "@/components/whiteboard/home";
import { aiReady } from "@/lib/ai";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getBoard, listBoards } from "@/lib/boards";
import { boardFonts } from "./fonts";

export const metadata: Metadata = { title: "Whiteboard" };

export default async function WhiteboardPage({ searchParams }: { searchParams: Promise<{ ask?: string; plan?: string; board?: string }> }) {
  const [{ ask, plan, board }, user] = await Promise.all([searchParams, requireOnboardedUser()]);
  const [boards, open] = await Promise.all([listBoards(user.id), board && /^[0-9a-f-]{36}$/i.test(board) ? getBoard(user.id, board) : null]);
  return (
    <WhiteboardHome
      boards={boards.map((b) => ({ id: b.id, title: b.title, updatedAt: b.updatedAt.toISOString(), questions: Number(b.questions), firstQuestion: b.firstQuestion }))}
      aiReady={aiReady()}
      fontClass={boardFonts}
      openBoard={open ?? undefined}
      initialAsk={ask ? ask.slice(0, 2000) : undefined}
      planItemId={plan && /^[0-9a-f-]{36}$/i.test(plan) ? plan : undefined}
      name={user.profile.displayName}
    />
  );
}
