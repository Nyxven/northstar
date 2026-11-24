import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashcardTest } from "@/components/flashcards/test";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, Panel } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getDeck } from "@/lib/flashcards";

export const metadata: Metadata = { title: "Test" };

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const data = await getDeck(user, id);
  if (!data) notFound();
  if (data.cards.length < 2) {
    return (
      <Panel>
        <EmptyState
          mascot="idle"
          title="Add a few more cards first"
          description="Test needs at least two cards in the set."
          action={
            <Link href={`/flashcards/${data.deck.id}/edit`} className={buttonClass("primary")}>
              Add cards
            </Link>
          }
        />
      </Panel>
    );
  }
  return (
    <FlashcardTest
      deck={{ id: data.deck.id, name: data.deck.name }}
      cards={data.cards.map((c) => ({ id: c.id, front: c.front, back: c.back }))}
    />
  );
}
