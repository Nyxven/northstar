"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Pencil, Play, Plus, RotateCcw, Search, Sparkles, Trash2, X } from "lucide-react";
import { addCards, deleteCard, deleteDeck, resetDeckProgress, saveCard, saveDeck } from "@/lib/actions/flashcards";
import { runAiTask } from "@/lib/ai-task";
import { describeInterval } from "@/lib/srs";
import { cn, plural } from "@/lib/utils";
import { FlashcardViewer, type ViewerHandle } from "@/components/flashcards/card-viewer";
import { ModeGrid } from "@/components/flashcards/modes";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button, buttonClass } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Badge, EmptyState, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type CardRow = { id: string; front: string; back: string; due: boolean; intervalDays: number; reps: number };

export function DeckEditor({
  deck,
  cards,
  subjects,
  documents,
  aiReady,
  planItemId,
}: {
  deck: { id: string; name: string; description: string | null; subjectId: string | null };
  cards: CardRow[];
  subjects: { id: string; name: string }[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
  planItemId?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [front, setFront] = React.useState("");
  const [back, setBack] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [editing, setEditing] = React.useState<CardRow | null>(null);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [adding, setAdding] = React.useState(cards.length === 0);
  const [currentId, setCurrentId] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const frontRef = React.useRef<HTMLTextAreaElement>(null);
  const viewerRef = React.useRef<ViewerHandle>(null);
  const viewerBox = React.useRef<HTMLDivElement>(null);

  const due = cards.filter((c) => c.due).length;
  const numbers = new Map(cards.map((c, i) => [c.id, i + 1]));
  const filtered = cards.filter((c) => {
    const needle = query.trim().toLowerCase();
    return !needle || c.front.toLowerCase().includes(needle) || c.back.toLowerCase().includes(needle);
  });

  function addCard(event: React.FormEvent) {
    event.preventDefault();
    if (!front.trim() || !back.trim()) return;
    startTransition(async () => {
      const result = await saveCard({ deckId: deck.id, front, back });
      if (!result.ok) return toast.error(result.error);
      setFront("");
      setBack("");
      frontRef.current?.focus();
    });
  }

  return (
    <>
      <Link href="/flashcards" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Flashcards
      </Link>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold leading-tight tracking-tight">{deck.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {plural(cards.length, "card")}
            {cards.length > 0 ? ` · ${due > 0 ? `${due} due now` : "all caught up"}` : ""}
            {deck.description ? ` · ${deck.description}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/flashcards/${deck.id}/edit`} className={buttonClass(cards.length > 0 ? "secondary" : "primary")}>
            <Pencil className="size-4" />
            {cards.length > 0 ? "Edit" : "Add cards"}
          </Link>
          {cards.length > 0 ? (
            <Link href={`/flashcards/${deck.id}/learn${planItemId ? `?plan=${planItemId}` : ""}`} className={buttonClass("primary")}>
              <Play className="size-4" fill="currentColor" />
              Learn
            </Link>
          ) : null}
          <Menu
            trigger={
              <Button variant="secondary" size="icon" aria-label="Deck actions">
                <MoreHorizontal className="size-4" />
              </Button>
            }
          >
            <MenuItem icon={<Pencil />} onSelect={() => setSettingsOpen(true)}>
              Rename, subject or description
            </MenuItem>
            {aiReady ? (
              <MenuItem icon={<Sparkles />} onSelect={() => setGenerateOpen(true)}>
                Generate more cards
              </MenuItem>
            ) : null}
            <MenuItem
              icon={<RotateCcw />}
              onSelect={() =>
                startTransition(async () => {
                  const result = await resetDeckProgress({ deckId: deck.id });
                  if (!result.ok) return toast.error(result.error);
                  toast.success("Progress reset. Every card is due again.");
                })
              }
            >
              Reset progress
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleteOpen(true)}>
              Delete deck
            </MenuItem>
          </Menu>
        </div>
      </header>

      {cards.length > 1 ? (
        <ModeGrid
          deckId={deck.id}
          cardCount={cards.length}
          due={due}
          planItemId={planItemId}
          onFlashcards={() => viewerBox.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        />
      ) : null}

      <div ref={viewerBox} className="scroll-mt-20" />
      {cards.length > 0 ? (
        <FlashcardViewer
          ref={viewerRef}
          deckId={deck.id}
          cards={cards}
          onCurrentChange={setCurrentId}
          planItemId={planItemId}
          onEdit={(id) => setEditing(cards.find((c) => c.id === id) ?? null)}
        />
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold tracking-tight">
          Cards in this deck <span className="tabular ml-1 font-normal text-muted">{cards.length}</span>
        </h2>
        <div className="flex items-center gap-2">
          {cards.length > 6 ? (
            <div className="relative w-40 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cards" aria-label="Search cards" className="h-8.5 pl-9 text-[13px]" />
            </div>
          ) : null}
          {cards.length > 0 ? (
            <Button
              variant={adding ? "ghost" : "secondary"}
              size="sm"
              aria-expanded={adding}
              onClick={() => {
                setAdding(!adding);
                if (!adding) requestAnimationFrame(() => frontRef.current?.focus());
              }}
            >
              {adding ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
              {adding ? "Close" : "Add card"}
            </Button>
          ) : null}
        </div>
      </div>

      {adding ? (
        <Panel className="mb-3 p-4">
          <form onSubmit={addCard} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Front" htmlFor="card-front">
                <Textarea ref={frontRef} id="card-front" value={front} onChange={(e) => setFront(e.target.value)} rows={2} maxLength={2000} placeholder="Question or term" className="min-h-16" />
              </Field>
              <Field label="Back" htmlFor="card-back">
                <Textarea
                  id="card-back"
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) addCard(e);
                  }}
                  rows={2}
                  maxLength={2000}
                  placeholder="Answer or definition"
                  className="min-h-16"
                />
              </Field>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="hidden text-xs text-faint sm:block">Ctrl + Enter adds the card.</p>
              <div className="flex gap-2">
                {aiReady ? (
                  <Button variant="ghost" onClick={() => setGenerateOpen(true)}>
                    <Sparkles className="size-4" />
                    Generate
                  </Button>
                ) : null}
                <Button type="submit" variant="primary" loading={pending} disabled={!front.trim() || !back.trim()}>
                  <Plus className="size-4" />
                  Add card
                </Button>
              </div>
            </div>
          </form>
        </Panel>
      ) : null}

      <Panel className="overflow-hidden">
        {cards.length === 0 ? (
          <EmptyState mascot="idle" title="This deck is empty" description="Add your first card above. Short, one-idea cards are easiest to remember." />
        ) : filtered.length === 0 ? (
          <EmptyState title="No matching cards" />
        ) : (
          <ol className="divide-y divide-line">
            {filtered.map((card) => {
              const current = card.id === currentId;
              return (
                <li key={card.id} className={cn("flex items-start gap-1 pr-2 transition-colors duration-200", current ? "bg-accent-soft" : "hover:bg-hover/50")}>
                  <button
                    type="button"
                    onClick={() => viewerRef.current?.show(card.id)}
                    title="Show this card in the flashcards"
                    aria-current={current || undefined}
                    className="grid min-w-0 flex-1 grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 py-2.5 pl-3 text-left sm:grid-cols-[1.75rem_minmax(0,2fr)_minmax(0,3fr)] sm:gap-x-4 sm:pl-4"
                  >
                    <span className={cn("tabular pt-px text-[12px]", current ? "font-semibold text-accent-text" : "text-faint")}>{numbers.get(card.id)}</span>
                    <span className="whitespace-pre-wrap break-words text-[13.5px] font-medium">{card.front}</span>
                    <span className="col-start-2 whitespace-pre-wrap break-words text-[13px] text-muted sm:col-start-3 sm:border-l sm:border-line sm:pl-4">{card.back}</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1 py-1.5">
                    {card.reps > 0 ? (
                      <Badge tone={card.due ? "blue" : "neutral"} className="hidden sm:inline-flex">
                        {card.due ? "Due" : describeInterval(card.intervalDays)}
                      </Badge>
                    ) : (
                      <Badge className="hidden sm:inline-flex">New</Badge>
                    )}
                    <Menu
                      trigger={
                        <Button variant="ghost" size="icon" className="size-8" aria-label="Card actions">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      }
                    >
                      <MenuItem icon={<Pencil />} onSelect={() => setEditing(card)}>
                        Edit
                      </MenuItem>
                      <MenuItem
                        icon={<Trash2 />}
                        danger
                        onSelect={() =>
                          startTransition(async () => {
                            const result = await deleteCard({ id: card.id });
                            if (!result.ok) toast.error(result.error);
                          })
                        }
                      >
                        Delete
                      </MenuItem>
                    </Menu>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>

      <EditCardDialog deckId={deck.id} card={editing} onClose={() => setEditing(null)} />
      <DeckSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} deck={deck} subjects={subjects} />
      <GenerateMoreDialog open={generateOpen} onOpenChange={setGenerateOpen} deckId={deck.id} documents={documents} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${deck.name}?`}
        description={`All ${plural(cards.length, "card")} and their review history are deleted. This cannot be undone.`}
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deleteDeck({ id: deck.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Deck deleted.");
            router.replace("/flashcards");
          })
        }
      />
    </>
  );
}

function EditCardDialog({ deckId, card, onClose }: { deckId: string; card: CardRow | null; onClose: () => void }) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  return (
    <Dialog
      open={Boolean(card)}
      onOpenChange={(o) => !o && onClose()}
      title="Edit card"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-card-form" variant="primary" loading={pending}>
            Save
          </Button>
        </>
      }
    >
      {card ? (
        <form
          id="edit-card-form"
          key={card.id}
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setError(null);
            startTransition(async () => {
              const result = await saveCard({ id: card.id, deckId, front: String(form.get("front") ?? ""), back: String(form.get("back") ?? "") });
              if (!result.ok) return setError(result.error);
              toast.success("Card updated.");
              onClose();
            });
          }}
        >
          <Field label="Front" htmlFor="edit-front">
            <Textarea id="edit-front" name="front" defaultValue={card.front} rows={3} maxLength={2000} required autoFocus />
          </Field>
          <Field label="Back" htmlFor="edit-back" error={error}>
            <Textarea id="edit-back" name="back" defaultValue={card.back} rows={4} maxLength={2000} required />
          </Field>
        </form>
      ) : null}
    </Dialog>
  );
}

function DeckSettingsDialog({
  open,
  onOpenChange,
  deck,
  subjects,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deck: { id: string; name: string; description: string | null; subjectId: string | null };
  subjects: { id: string; name: string }[];
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit deck"
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="deck-settings-form" variant="primary" loading={pending}>
            Save
          </Button>
        </>
      }
    >
      <form
        id="deck-settings-form"
        key={String(open)}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setError(null);
          startTransition(async () => {
            const result = await saveDeck({
              id: deck.id,
              name: String(form.get("name") ?? ""),
              description: String(form.get("description") ?? "") || null,
              subjectId: String(form.get("subjectId") ?? "") || null,
            });
            if (!result.ok) return setError(result.error);
            toast.success("Deck updated.");
            onOpenChange(false);
          });
        }}
      >
        <Field label="Name" htmlFor="deck-edit-name" error={error}>
          <Input id="deck-edit-name" name="name" defaultValue={deck.name} maxLength={100} required autoFocus />
        </Field>
        <Field label="Subject" htmlFor="deck-edit-subject" optional>
          <Select id="deck-edit-subject" name="subjectId" defaultValue={deck.subjectId ?? ""}>
            <option value="">No subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Description" htmlFor="deck-edit-description" optional>
          <Textarea id="deck-edit-description" name="description" defaultValue={deck.description ?? ""} maxLength={400} rows={2} />
        </Field>
      </form>
    </Dialog>
  );
}

function GenerateMoreDialog({
  open,
  onOpenChange,
  deckId,
  documents,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deckId: string;
  documents: { id: string; name: string }[];
}) {
  const toast = useToast();
  const [material, setMaterial] = React.useState<MaterialChoice | null>(null);
  const [count, setCount] = React.useState(10);
  const [drafts, setDrafts] = React.useState<{ front: string; back: string }[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (open) {
      setDrafts(null);
      setError(null);
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={drafts ? "Review new cards" : "Generate cards"}
      description={drafts ? "Remove or edit anything before adding. AI can make mistakes." : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={() => (drafts ? setDrafts(null) : onOpenChange(false))}>
            {drafts ? "Back" : "Cancel"}
          </Button>
          {drafts ? (
            <Button
              variant="primary"
              loading={pending}
              disabled={drafts.length === 0}
              onClick={() =>
                startTransition(async () => {
                  const result = await addCards({ deckId, cards: drafts.filter((d) => d.front.trim() && d.back.trim()) });
                  if (!result.ok) return setError(result.error);
                  toast.success(`${plural(result.data.added, "card")} added.`);
                  onOpenChange(false);
                })
              }
            >
              Add {plural(drafts.length, "card")}
            </Button>
          ) : (
            <Button
              variant="primary"
              loading={pending}
              disabled={!material}
              onClick={() =>
                material &&
                startTransition(async () => {
                  setError(null);
                  const result = await runAiTask("flashcards", { material, count });
                  if (!result.ok) return setError(result.error);
                  setDrafts(result.data.cards);
                })
              }
            >
              <Sparkles className="size-4" />
              Generate
            </Button>
          )}
        </>
      }
    >
      {drafts ? (
        <ol className="space-y-2.5">
          {drafts.map((d, i) => (
            <li key={i} className="flex gap-2 rounded-xl border border-line bg-bg/40 p-3">
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                <Textarea value={d.front} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, front: e.target.value } : x)))} rows={2} aria-label={`Card ${i + 1} front`} className="min-h-16" />
                <Textarea value={d.back} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, back: e.target.value } : x)))} rows={2} aria-label={`Card ${i + 1} back`} className="min-h-16" />
              </div>
              <Button variant="ghost" size="icon" className="size-8" aria-label={`Remove card ${i + 1}`} onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}>
                <Trash2 className="size-3.5" />
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="space-y-4">
          <MaterialPicker value={material} onChange={setMaterial} documents={documents} />
          <Field label="Number of cards" htmlFor="more-count">
            <Select id="more-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 10, 15, 20].map((n) => (
                <option key={n} value={n}>
                  {n} cards
                </option>
              ))}
            </Select>
          </Field>
        </div>
      )}
      {error ? <p role="alert" className="mt-3 text-[13px] text-red">{error}</p> : null}
    </Dialog>
  );
}
