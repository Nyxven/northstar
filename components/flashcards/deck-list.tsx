"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Layers, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { saveDeck } from "@/lib/actions/flashcards";
import { runAiTask } from "@/lib/ai-task";
import { cn, plural } from "@/lib/utils";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { EmptyState, Notice, Panel, Progress, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type DeckSummary = {
  id: string;
  name: string;
  description: string | null;
  subject: string | null;
  total: number;
  due: number;
  learned: number;
};

export function DeckList({
  decks,
  subjects,
  documents,
  aiReady,
}: {
  decks: DeckSummary[];
  subjects: { id: string; name: string }[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (params.get("new") === "1") router.replace("/flashcards/new");
    else if (params.get("generate") === "1") {
      setOpen(true);
      router.replace("/flashcards", { scroll: false });
    }
  }, [params, router]);

  const filtered = decks.filter((d) => {
    const needle = query.trim().toLowerCase();
    return !needle || [d.name, d.description, d.subject].some((v) => v?.toLowerCase().includes(needle));
  });
  const dueTotal = decks.reduce((sum, d) => sum + d.due, 0);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {decks.length > 0 ? (
          <div className="relative min-w-40 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search decks" aria-label="Search decks" className="pl-9" />
          </div>
        ) : null}
        {dueTotal > 0 ? <p className="text-[13px] text-muted">{plural(dueTotal, "card")} due for review</p> : null}
        <div className="flex-1" />
        {aiReady ? (
          <Button variant="secondary" onClick={() => setOpen(true)}>
            <Sparkles className="size-4" />
            Generate with AI
          </Button>
        ) : null}
        <Link href="/flashcards/new" className={buttonClass("primary")}>
          <Plus className="size-4" />
          Create set
        </Link>
      </div>

      {decks.length === 0 ? (
        <Panel>
          <EmptyState mascot="happy"
            icon={<Layers />}
            title="No flashcard decks yet"
            description="Make cards yourself, or let the assistant draft them from a topic, your notes or a PDF. Review uses spaced repetition, so hard cards come back sooner."
            action={
              <Link href="/flashcards/new" className={buttonClass("primary")}>
                <Plus className="size-4" />
                Create your first set
              </Link>
            }
          />
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel>
          <EmptyState title="No matching decks" description="Try a different search." />
        </Panel>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((deck) => (
            <Panel key={deck.id} className="flex flex-col p-4 transition-colors duration-200 hover:border-line-strong">
              <Link href={`/flashcards/${deck.id}`} className="min-w-0">
                <p className="truncate text-[15px] font-semibold tracking-tight">{deck.name}</p>
                <p className="mt-0.5 truncate text-xs text-muted">{[deck.subject, plural(deck.total, "card")].filter(Boolean).join(" · ")}</p>
                {deck.description ? <p className="mt-2 line-clamp-2 text-[13px] text-muted">{deck.description}</p> : null}
              </Link>
              <div className="mt-auto pt-4">
                <Progress value={deck.total ? (deck.learned / deck.total) * 100 : 0} tone="green" label={`${deck.name} progress`} />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className={cn("text-xs", deck.due > 0 ? "font-medium text-accent-text" : "text-faint")}>
                    {deck.total === 0 ? "No cards yet" : deck.due > 0 ? `${deck.due} due now` : "All caught up"}
                  </span>
                  {deck.total > 1 ? (
                    <span className="flex gap-1.5">
                      <Link href={`/flashcards/${deck.id}/learn`} className={buttonClass("secondary", "sm")}>
                        Learn
                      </Link>
                      <Link href={`/flashcards/${deck.id}/study`} className={buttonClass(deck.due > 0 ? "primary" : "secondary", "sm")}>
                        Review
                      </Link>
                    </span>
                  ) : (
                    <Link href={`/flashcards/${deck.id}/edit`} className={buttonClass("secondary", "sm")}>
                      Add cards
                    </Link>
                  )}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <NewDeckDialog open={open} onOpenChange={setOpen} subjects={subjects} documents={documents} aiReady={aiReady} />
    </>
  );
}

type Draft = { front: string; back: string };

export function NewDeckDialog({
  open,
  onOpenChange,
  subjects,
  documents,
  aiReady,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: { id: string; name: string }[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = React.useState<"ai" | "manual">(aiReady ? "ai" : "manual");
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [subjectId, setSubjectId] = React.useState("");
  const [material, setMaterial] = React.useState<MaterialChoice | null>(null);
  const [count, setCount] = React.useState(12);
  const [drafts, setDrafts] = React.useState<Draft[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [generating, startGenerating] = React.useTransition();
  const [saving, startSaving] = React.useTransition();

  React.useEffect(() => {
    if (!open) return;
    setName("");
    setDescription("");
    setSubjectId("");
    setMaterial(null);
    setDrafts(null);
    setError(null);
    setMode(aiReady ? "ai" : "manual");
  }, [open, aiReady]);

  function generate() {
    if (!material) return;
    setError(null);
    startGenerating(async () => {
      const result = await runAiTask("flashcards", { material, count });
      if (!result.ok) return setError(result.error);
      setDrafts(result.data.cards);
      if (!name.trim()) setName(result.data.label.replace(/\.(pdf|txt)$/i, "").slice(0, 100));
    });
  }

  function save() {
    setError(null);
    const cards = (drafts ?? []).map((d) => ({ front: d.front.trim(), back: d.back.trim() })).filter((d) => d.front && d.back);
    startSaving(async () => {
      const result = await saveDeck({ name, description: description || null, subjectId: subjectId || null, cards });
      if (!result.ok) return setError(result.error);
      toast.success(cards.length ? `Deck created with ${plural(cards.length, "card")}.` : "Deck created.");
      onOpenChange(false);
      router.push(`/flashcards/${result.data.id}`);
    });
  }

  const reviewing = drafts !== null;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={reviewing ? "Review your cards" : "New flashcard deck"}
      description={reviewing ? "Edit or remove anything before saving. AI can make mistakes." : undefined}
      footer={
        <>
          {reviewing ? (
            <Button variant="ghost" className="sm:mr-auto" onClick={() => setDrafts(null)} disabled={saving}>
              Back
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {mode === "ai" && !reviewing ? (
            <Button variant="primary" onClick={generate} loading={generating} disabled={!material}>
              <Sparkles className="size-4" />
              {generating ? "Generating…" : "Generate cards"}
            </Button>
          ) : (
            <Button variant="primary" onClick={save} loading={saving} disabled={!name.trim() || (reviewing && drafts.length === 0)}>
              {reviewing ? `Save deck with ${plural(drafts.length, "card")}` : "Create deck"}
            </Button>
          )}
        </>
      }
    >
      {reviewing ? (
        <div className="space-y-4">
          <Field label="Deck name" htmlFor="deck-name">
            <Input id="deck-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
          </Field>
          <ol className="space-y-2.5">
            {drafts.map((d, i) => (
              <li key={i} className="rounded-xl border border-line bg-bg/40 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-faint">Card {i + 1}</span>
                  <Button variant="ghost" size="icon" className="size-7" aria-label={`Remove card ${i + 1}`} onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Textarea value={d.front} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, front: e.target.value } : x)))} rows={2} aria-label={`Card ${i + 1} front`} className="min-h-16" />
                  <Textarea value={d.back} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, back: e.target.value } : x)))} rows={2} aria-label={`Card ${i + 1} back`} className="min-h-16" />
                </div>
              </li>
            ))}
          </ol>
          {error ? <p role="alert" className="text-[13px] text-red">{error}</p> : null}
        </div>
      ) : (
        <div className="space-y-4">
          <Segmented
            label="How to start"
            value={mode}
            onChange={setMode}
            options={[
              { value: "ai", label: "Generate with AI" },
              { value: "manual", label: "Start empty" },
            ]}
          />
          {mode === "ai" && !aiReady ? (
            <Notice tone="amber" title="AI is not connected yet">
              Generating cards needs an AI provider key on the server. You can still create a deck and add cards yourself.
            </Notice>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Deck name" htmlFor="deck-name-new" optional={mode === "ai"} hint={mode === "ai" ? "Filled in from your source if left blank." : undefined}>
              <Input id="deck-name-new" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="e.g. UPCAT Biology" />
            </Field>
            <Field label="Subject" htmlFor="deck-subject" optional>
              <Select id="deck-subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          {mode === "manual" ? (
            <Field label="Description" htmlFor="deck-description" optional>
              <Textarea id="deck-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} rows={2} />
            </Field>
          ) : aiReady ? (
            <>
              <MaterialPicker value={material} onChange={setMaterial} documents={documents} />
              <Field label="Number of cards" htmlFor="deck-count">
                <Select id="deck-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
                  {[6, 10, 12, 15, 20, 25, 30].map((n) => (
                    <option key={n} value={n}>
                      {n} cards
                    </option>
                  ))}
                </Select>
              </Field>
            </>
          ) : null}
          {error ? (
            <p role="alert" className="flex items-start gap-2 rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
              <X className="mt-0.5 size-3.5 shrink-0" />
              {error}
            </p>
          ) : null}
        </div>
      )}
    </Dialog>
  );
}
