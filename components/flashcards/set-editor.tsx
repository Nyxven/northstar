"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowLeftRight, ArrowUp, FileInput, Plus, Sparkles, Trash2 } from "lucide-react";
import { saveSet } from "@/lib/actions/flashcards";
import { runAiTask } from "@/lib/ai-task";
import { cn, plural } from "@/lib/utils";
import { MaterialPicker, type MaterialChoice } from "@/components/study/material-picker";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type Row = { key: string; id?: string; front: string; back: string };

let counter = 0;
const newRow = (front = "", back = ""): Row => ({ key: `r${++counter}`, front, back });

/**
 * Create or edit a whole set the way Quizlet does: a title, then numbered
 * rows of term and definition. Tab from the last definition adds a card,
 * cards can be imported from pasted text or drafted by AI, and the sides can
 * be swapped in one click.
 */
export function SetEditor({
  deck,
  initialCards,
  subjects,
  documents,
  aiReady,
}: {
  deck?: { id: string; name: string; description: string | null; subjectId: string | null };
  initialCards?: { id: string; front: string; back: string }[];
  subjects: { id: string; name: string }[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const editing = Boolean(deck);
  const [name, setName] = React.useState(deck?.name ?? "");
  const [description, setDescription] = React.useState(deck?.description ?? "");
  const [subjectId, setSubjectId] = React.useState(deck?.subjectId ?? "");
  const [rows, setRows] = React.useState<Row[]>(() =>
    initialCards?.length ? initialCards.map((c) => ({ ...newRow(c.front, c.back), id: c.id })) : [newRow(), newRow(), newRow()],
  );
  const [importOpen, setImportOpen] = React.useState(false);
  const [aiOpen, setAiOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [problems, setProblems] = React.useState<Set<string>>(new Set());
  const [dirty, setDirty] = React.useState(false);
  const [saving, startSaving] = React.useTransition();
  const focusKey = React.useRef<string | null>(null);

  /* Warn before leaving with unsaved changes. */
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  React.useEffect(() => {
    if (!focusKey.current) return;
    document.getElementById(`term-${focusKey.current}`)?.focus();
    focusKey.current = null;
  });

  function change(next: Row[]) {
    setRows(next);
    setDirty(true);
  }

  function update(key: string, side: "front" | "back", value: string) {
    change(rows.map((r) => (r.key === key ? { ...r, [side]: value } : r)));
    if (problems.has(key)) setProblems(new Set([...problems].filter((k) => k !== key)));
  }

  function addRow(after?: number) {
    const row = newRow();
    const next = [...rows];
    next.splice(after === undefined ? rows.length : after + 1, 0, row);
    focusKey.current = row.key;
    change(next);
  }

  function move(index: number, by: number) {
    const target = index + by;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [row] = next.splice(index, 1);
    if (row) next.splice(target, 0, row);
    change(next);
  }

  function append(cards: { front: string; back: string }[]) {
    const filled = rows.filter((r) => r.front.trim() || r.back.trim());
    change([...filled, ...cards.map((c) => newRow(c.front, c.back))]);
  }

  const filledCount = rows.filter((r) => r.front.trim() && r.back.trim()).length;

  function save() {
    setError(null);
    const half = rows.filter((r) => Boolean(r.front.trim()) !== Boolean(r.back.trim()));
    if (!name.trim()) return setError("Give the set a title.");
    if (half.length) {
      setProblems(new Set(half.map((r) => r.key)));
      document.getElementById(`term-${half[0]?.key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return setError(`${plural(half.length, "card")} ${half.length === 1 ? "is" : "are"} missing a term or a definition.`);
    }
    const cards = rows.filter((r) => r.front.trim() && r.back.trim()).map((r) => ({ id: r.id, front: r.front.trim(), back: r.back.trim() }));
    if (cards.length === 0) return setError("Add at least one card with a term and a definition.");
    startSaving(async () => {
      const result = await saveSet({ id: deck?.id, name: name.trim(), description: description.trim() || null, subjectId: subjectId || null, cards });
      if (!result.ok) return setError(result.error);
      setDirty(false);
      toast.success(editing ? "Set saved." : `Set created with ${plural(cards.length, "card")}.`);
      router.push(`/flashcards/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          save();
        }
      }}
    >
      <div className="sticky top-14 z-10 -mx-4 mb-5 flex items-center gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <Link href={deck ? `/flashcards/${deck.id}` : "/flashcards"} className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
          <ArrowLeft className="size-3.5" />
          {deck ? "Back to set" : "Flashcards"}
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight">{editing ? "Edit set" : "Create a new flashcard set"}</h1>
        <span className="tabular hidden text-xs text-muted sm:inline">{plural(filledCount, "card")}</span>
        <Button variant="primary" loading={saving} onClick={save}>
          {editing ? "Save" : "Create"}
        </Button>
      </div>

      <div className="space-y-3">
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setDirty(true);
          }}
          maxLength={100}
          placeholder='Enter a title, like "Biology - Chapter 22: Evolution"'
          aria-label="Title"
          className="h-12 text-[16px] font-medium"
          autoFocus={!editing}
        />
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <Textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setDirty(true);
            }}
            maxLength={400}
            rows={2}
            placeholder="Add a description..."
            aria-label="Description"
            className="min-h-[3.25rem]"
          />
          <Select value={subjectId} onChange={(e) => (setSubjectId(e.target.value), setDirty(true))} aria-label="Subject">
            <option value="">No subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="my-5 flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setImportOpen(true)}>
          <FileInput className="size-4" />
          Import
        </Button>
        {aiReady ? (
          <Button variant="secondary" size="sm" onClick={() => setAiOpen(true)}>
            <Sparkles className="size-4" />
            Generate with AI
          </Button>
        ) : null}
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          title="Swap terms and definitions"
          onClick={() => change(rows.map((r) => ({ ...r, front: r.back, back: r.front })))}
        >
          <ArrowLeftRight className="size-4" />
          Swap terms and definitions
        </Button>
      </div>

      <ol className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key}>
            <Panel className={cn("overflow-hidden", problems.has(row.key) && "border-red/50")}>
              <div className="flex items-center gap-1 border-b border-line px-4 py-2">
                <span className="tabular flex-1 text-[13px] font-semibold text-muted">{index + 1}</span>
                <Button variant="ghost" size="icon" className="size-7" aria-label={`Move card ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="size-7" aria-label={`Move card ${index + 1} down`} disabled={index === rows.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Delete card ${index + 1}`}
                  disabled={rows.length === 1}
                  onClick={() => change(rows.filter((r) => r.key !== row.key))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
              <div className="grid gap-4 px-4 pb-4 pt-3 sm:grid-cols-2 sm:gap-6">
                <label className="block">
                  <textarea
                    id={`term-${row.key}`}
                    value={row.front}
                    onChange={(e) => update(row.key, "front", e.target.value)}
                    maxLength={2000}
                    rows={1}
                    placeholder="Enter term"
                    className="block min-h-9 w-full resize-none border-0 border-b-2 border-line bg-transparent px-0 py-1.5 text-[15px] outline-none transition-colors [field-sizing:content] placeholder:text-faint focus:border-accent"
                  />
                  <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-wide text-faint">Term</span>
                </label>
                <label className="block">
                  <textarea
                    value={row.back}
                    onChange={(e) => update(row.key, "back", e.target.value)}
                    onKeyDown={(e) => {
                      /* Tab from the last definition starts a new card, like Quizlet. */
                      if (e.key === "Tab" && !e.shiftKey && index === rows.length - 1) {
                        e.preventDefault();
                        addRow();
                      }
                    }}
                    maxLength={2000}
                    rows={1}
                    placeholder="Enter definition"
                    className="block min-h-9 w-full resize-none border-0 border-b-2 border-line bg-transparent px-0 py-1.5 text-[15px] outline-none transition-colors [field-sizing:content] placeholder:text-faint focus:border-accent"
                  />
                  <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-wide text-faint">Definition</span>
                </label>
              </div>
            </Panel>
            {index < rows.length - 1 ? (
              <div className="group relative h-0">
                <button
                  type="button"
                  onClick={() => addRow(index)}
                  aria-label={`Add a card after card ${index + 1}`}
                  className="absolute left-1/2 top-[-0.4rem] z-[1] grid size-6 -translate-x-1/2 place-items-center rounded-full border border-line bg-raised text-muted opacity-0 shadow-sm transition-opacity hover:text-accent-text focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={() => addRow()}
        className="mt-3 flex h-16 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-[13px] font-semibold uppercase tracking-wide text-muted transition-colors hover:border-accent hover:text-accent-text"
      >
        <Plus className="size-4" />
        Add a card
      </button>

      {error ? (
        <p role="alert" className="mt-4 rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="hidden text-xs text-faint sm:block">Tab from the last definition adds a card · Ctrl + Enter saves</p>
        <Button variant="primary" size="lg" loading={saving} onClick={save}>
          {editing ? "Save" : "Create"}
        </Button>
      </div>

      <ImportDialog open={importOpen} onOpenChange={setImportOpen} onImport={append} />
      {aiReady ? <AiDialog open={aiOpen} onOpenChange={setAiOpen} documents={documents} onAdd={append} onTitle={(t) => !name.trim() && setName(t)} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Import from pasted text                                             */
/* ------------------------------------------------------------------ */

function parseImport(text: string, between: string, cardSep: string) {
  const termSep = between === "tab" ? "\t" : between === "comma" ? "," : between;
  const rowsSep = cardSep === "newline" ? /\r?\n/ : cardSep === "semicolon" ? ";" : cardSep;
  if (!termSep || !rowsSep) return [];
  return text
    .split(rowsSep)
    .map((line) => {
      const at = line.indexOf(termSep);
      if (at < 0) return null;
      return { front: line.slice(0, at).trim(), back: line.slice(at + termSep.length).trim() };
    })
    .filter((c): c is { front: string; back: string } => Boolean(c && c.front && c.back))
    .slice(0, 500);
}

function ImportDialog({ open, onOpenChange, onImport }: { open: boolean; onOpenChange: (open: boolean) => void; onImport: (cards: { front: string; back: string }[]) => void }) {
  const [text, setText] = React.useState("");
  const [between, setBetween] = React.useState("tab");
  const [customBetween, setCustomBetween] = React.useState("-");
  const [cardSep, setCardSep] = React.useState("newline");
  const [customCard, setCustomCard] = React.useState("\\n\\n");
  const parsed = parseImport(text, between === "custom" ? customBetween : between, cardSep === "custom" ? customCard.replace(/\\n/g, "\n") : cardSep);

  React.useEffect(() => {
    if (open) setText("");
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Import your data"
      description="Copy and paste from Word, Excel, Google Docs, Quizlet exports and more."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={parsed.length === 0}
            onClick={() => {
              onImport(parsed);
              onOpenChange(false);
            }}
          >
            Import {parsed.length ? plural(parsed.length, "card") : ""}
          </Button>
        </>
      }
    >
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        placeholder={"Word 1\tDefinition 1\nWord 2\tDefinition 2\nWord 3\tDefinition 3"}
        aria-label="Text to import"
        className="font-mono text-[13px]"
      />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium">Between term and definition</legend>
          <div className="space-y-1.5 text-[13px]">
            {[
              ["tab", "Tab"],
              ["comma", "Comma"],
              ["custom", "Custom"],
            ].map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="import-between" value={value} checked={between === value} onChange={() => setBetween(value as string)} className="accent-[var(--accent)]" />
                {label}
                {value === "custom" ? <Input value={customBetween} onChange={(e) => setCustomBetween(e.target.value)} aria-label="Custom separator between term and definition" className="ml-1 h-7 w-20 text-[13px]" /> : null}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium">Between cards</legend>
          <div className="space-y-1.5 text-[13px]">
            {[
              ["newline", "New line"],
              ["semicolon", "Semicolon"],
              ["custom", "Custom"],
            ].map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="import-cards" value={value} checked={cardSep === value} onChange={() => setCardSep(value as string)} className="accent-[var(--accent)]" />
                {label}
                {value === "custom" ? <Input value={customCard} onChange={(e) => setCustomCard(e.target.value)} aria-label="Custom separator between cards" className="ml-1 h-7 w-20 text-[13px]" /> : null}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="mt-4">
        <p className="mb-2 text-[13px] font-medium">Preview {parsed.length ? `· ${plural(parsed.length, "card")}` : ""}</p>
        {parsed.length === 0 ? (
          <p className="text-[13px] text-faint">Nothing to preview yet.</p>
        ) : (
          <ol className="max-h-48 divide-y divide-line overflow-y-auto rounded-xl border border-line text-[13px]">
            {parsed.slice(0, 50).map((c, i) => (
              <li key={i} className="grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1.4fr)] gap-3 px-3 py-2">
                <span className="tabular text-faint">{i + 1}</span>
                <span className="truncate font-medium">{c.front}</span>
                <span className="truncate text-muted">{c.back}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* AI drafts                                                           */
/* ------------------------------------------------------------------ */

function AiDialog({
  open,
  onOpenChange,
  documents,
  onAdd,
  onTitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documents: { id: string; name: string }[];
  onAdd: (cards: { front: string; back: string }[]) => void;
  onTitle: (title: string) => void;
}) {
  const [material, setMaterial] = React.useState<MaterialChoice | null>(null);
  const [count, setCount] = React.useState(15);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Generate cards with AI"
      description="Cards are added to the set below, where you can edit or delete them before saving. AI can make mistakes."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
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
                onAdd(result.data.cards);
                onTitle(result.data.label.replace(/\.(pdf|txt)$/i, "").slice(0, 100));
                onOpenChange(false);
              })
            }
          >
            <Sparkles className="size-4" />
            Generate
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <MaterialPicker value={material} onChange={setMaterial} documents={documents} />
        <Field label="Number of cards" htmlFor="ai-count">
          <Select id="ai-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
            {[5, 10, 15, 20, 25, 30].map((n) => (
              <option key={n} value={n}>
                {n} cards
              </option>
            ))}
          </Select>
        </Field>
        {error ? (
          <p role="alert" className="text-[13px] text-red">
            {error}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
