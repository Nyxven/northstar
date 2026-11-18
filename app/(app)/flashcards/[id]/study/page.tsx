import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudySession } from "@/components/flashcards/study-session";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDeck } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Study" };

export default async function StudyDeckPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string; plan?: string }>;
}) {
  const [{ id }, { mode: rawMode, plan }] = await Promise.all([params, searchParams]);
  const user = await requireOnboardedUser();
  const data = await getDeck(user, id);
  if (!data) notFound();

  const now = Date.now();
  const due = data.cards.filter((c) => c.reps === 0 || c.dueAt.getTime() <= now);
  /* With nothing due, studying the deck means practising every card. */
  const mode = rawMode === "all" || due.length === 0 ? "all" : "due";
  const chosen = (mode === "all" ? data.cards : due).slice(0, 100);
  if (mode === "due") chosen.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());

  return (
    <StudySession
      key={mode}
      mode={mode}
      planItemId={plan && /^[0-9a-f-]{36}$/i.test(plan) ? plan : undefined}
      deck={{ id: data.deck.id, name: data.deck.name }}
      cards={chosen.map((c) => ({ id: c.id, front: c.front, back: c.back, intervalDays: c.intervalDays, ease: c.ease, reps: c.reps, lapses: c.lapses }))}
    />
  );
}
