"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, ChevronRight, MoreHorizontal, PenLine, Trash2 } from "lucide-react";
import { deleteWhiteboard } from "@/lib/actions/whiteboards";
import { timeAgo } from "@/lib/dates";
import { plural } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/ui/mascot";
import { Menu, MenuItem } from "@/components/ui/menu";
import { EmptyState, Notice, PageHeader, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { AskBar } from "./ask-bar";
import { Board, type BoardData } from "./board";

const EXAMPLES = [
  "Find the PPM of 36 mg of salt in 6 kg of solution",
  "Solve 2x² − 8x + 6 = 0 step by step",
  "How does photosynthesis work?",
  "Explain Newton's second law with an example",
  "What is the difference between a simile and a metaphor?",
  "Convert 0.375 to a fraction",
];

type BoardRow = { id: string; title: string; updatedAt: string; questions: number; firstQuestion: string | null };

export function WhiteboardHome({
  boards,
  aiReady,
  fontClass,
  openBoard,
  initialAsk,
  planItemId,
  name,
}: {
  boards: BoardRow[];
  aiReady: boolean;
  fontClass: string;
  openBoard?: BoardData;
  initialAsk?: string;
  planItemId?: string;
  name: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [active, setActive] = React.useState<{ question: string; image: string | null; plan?: string } | { board: BoardData } | null>(
    openBoard ? { board: openBoard } : initialAsk && aiReady ? { question: initialAsk, image: null, plan: planItemId } : null,
  );
  const [pending, startTransition] = React.useTransition();

  function closeBoard() {
    setActive(null);
    window.history.replaceState(null, "", "/whiteboard");
    router.refresh();
  }

  return (
    <>
      <PageHeader title="Whiteboard" description="Ask anything and Lumi explains it out loud while writing it out, step by step." />

      {aiReady ? (
        <Panel className="relative mb-8 overflow-hidden p-5 sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
            <Mascot mood="happy" className="size-20 shrink-0 sm:size-24" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight sm:text-xl">What should we work through, {name || "friend"}?</h2>
              <p className="mt-1 text-[13px] text-muted">
                Type a question or add a photo of your homework. I&apos;ll talk you through it on the board, and you can ask follow-ups.
              </p>
            </div>
          </div>
          <div className="relative mt-5">
            <AskBar variant="hero" onAsk={(question, image) => setActive({ question, image })} placeholder="Ask anything…" />
          </div>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setActive({ question: example, image: null })}
                className="rounded-full border border-line px-3 py-1.5 text-left text-[12.5px] text-muted transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-fg"
              >
                {example}
              </button>
            ))}
          </div>
        </Panel>
      ) : (
        <Notice tone="amber" title="AI is not connected yet" className="mb-8">
          The whiteboard needs an AI provider key on the server (AI_API_KEY).
        </Notice>
      )}

      <h2 className="mb-3 text-[15px] font-semibold tracking-tight">
        Your boards <span className="tabular ml-1 font-normal text-muted">{boards.length}</span>
      </h2>
      <Panel className="overflow-hidden">
        {boards.length === 0 ? (
          <EmptyState mascot="idle" title="No boards yet" description="Every question you ask is saved here, so you can replay Lumi's explanation before a test." />
        ) : (
          <ul className="divide-y divide-line">
            {boards.map((board) => (
              <li key={board.id} className="flex items-center gap-1 pr-2 transition-colors hover:bg-hover/50">
                <Link href={`/whiteboard/${board.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                    <PenLine className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">{board.title}</span>
                    <span className="block truncate text-xs text-muted">
                      {plural(board.questions, "question")} · {timeAgo(new Date(board.updatedAt))}
                      {board.firstQuestion && board.firstQuestion !== board.title ? ` · ${board.firstQuestion}` : ""}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-faint" />
                </Link>
                <Menu
                  trigger={
                    <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${board.title}`}>
                      <MoreHorizontal className="size-4" />
                    </Button>
                  }
                >
                  <MenuItem
                    icon={<Trash2 />}
                    danger
                    onSelect={() =>
                      startTransition(async () => {
                        const result = await deleteWhiteboard({ id: board.id });
                        if (!result.ok) toast.error(result.error);
                        else router.refresh();
                      })
                    }
                  >
                    Delete
                  </MenuItem>
                </Menu>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {pending ? <span className="sr-only">Deleting…</span> : null}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
        <Camera className="size-3.5" />
        Photos are only used to answer your question and are not stored.
      </p>

      {active && "board" in active ? <Board key={active.board.id} initial={active.board} fontClass={fontClass} onClose={closeBoard} /> : null}
      {active && "question" in active ? (
        <Board ask={{ question: active.question, image: active.image }} planItemId={active.plan} fontClass={fontClass} onClose={closeBoard} />
      ) : null}
    </>
  );
}
