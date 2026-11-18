"use client";

import * as React from "react";
import { FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/primitives";

export type MaterialChoice =
  | { source: "topic"; topic: string }
  | { source: "text"; text: string; label?: string }
  | { source: "document"; documentId: string }
  | { source: "deck"; deckId: string };

type Mode = "topic" | "text" | "file" | "document" | "deck";

/**
 * Lets the student say where generated questions should come from: a topic,
 * pasted notes, a PDF/TXT picked from their device (read once, not stored),
 * one of their stored documents, or (for quizzes) a flashcard deck.
 */
export function MaterialPicker({
  value,
  onChange,
  documents,
  decks,
  initialDeckId,
}: {
  initialDeckId?: string;
  value: MaterialChoice | null;
  onChange: (value: MaterialChoice | null) => void;
  documents: { id: string; name: string }[];
  decks?: { id: string; name: string }[];
}) {
  const [mode, setMode] = React.useState<Mode>(initialDeckId ? "deck" : "topic");
  /* Starts from a topic passed in (for example from a link), otherwise empty. */
  const [topic, setTopic] = React.useState(value?.source === "topic" ? value.topic : "");
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<{ name: string; text: string; truncated: boolean } | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [reading, setReading] = React.useState(false);
  const [documentId, setDocumentId] = React.useState("");
  const [deckId, setDeckId] = React.useState(initialDeckId ?? "");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (mode === "topic") onChange(topic.trim().length >= 2 ? { source: "topic", topic: topic.trim() } : null);
    else if (mode === "text") onChange(text.trim().length >= 40 ? { source: "text", text } : null);
    else if (mode === "file") onChange(file ? { source: "text", text: file.text, label: file.name } : null);
    else if (mode === "document") onChange(documentId ? { source: "document", documentId } : null);
    else onChange(deckId ? { source: "deck", deckId } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topic, text, file, documentId, deckId]);

  async function readFile(picked: File) {
    setFileError(null);
    setReading(true);
    try {
      const body = new FormData();
      body.append("file", picked);
      const response = await fetch("/api/ai/extract", { method: "POST", body });
      const data = (await response.json()) as { name?: string; text?: string; truncated?: boolean; error?: string };
      if (!response.ok || !data.text) throw new Error(data.error ?? "We could not read that file.");
      setFile({ name: data.name ?? picked.name, text: data.text, truncated: Boolean(data.truncated) });
    } catch (error) {
      setFile(null);
      setFileError(error instanceof Error ? error.message : "We could not read that file.");
    } finally {
      setReading(false);
    }
  }

  const options: { value: Mode; label: string }[] = [
    { value: "topic", label: "Topic" },
    { value: "text", label: "Paste notes" },
    { value: "file", label: "PDF / TXT" },
    ...(documents.length > 0 ? [{ value: "document" as const, label: "My documents" }] : []),
    ...(decks && decks.length > 0 ? [{ value: "deck" as const, label: "A deck" }] : []),
  ];

  return (
    <div className="space-y-3">
      <Segmented label="Source" value={mode} onChange={setMode} options={options} className="max-w-full overflow-x-auto" />
      {mode === "topic" ? (
        <Field label="Topic" htmlFor="material-topic" hint="The AI writes from general knowledge. Check anything important against your textbook.">
          <Input id="material-topic" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={200} placeholder="e.g. Photosynthesis, or Solving quadratic equations" />
        </Field>
      ) : mode === "text" ? (
        <Field label="Your notes" htmlFor="material-text" hint={`${text.trim().length.toLocaleString()} characters · questions will only use what is here`}>
          <Textarea id="material-text" value={text} onChange={(e) => setText(e.target.value)} rows={8} maxLength={60000} placeholder="Paste a lesson, reviewer or notes (at least a few sentences)." />
        </Field>
      ) : mode === "file" ? (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,text/plain"
            className="sr-only"
            aria-label="Choose a PDF or TXT file"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) void readFile(picked);
              e.target.value = "";
            }}
          />
          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
              <FileUp className="size-4 shrink-0 text-accent-text" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium">{file.name}</p>
                <p className="text-xs text-muted">
                  {file.text.length.toLocaleString()} characters read{file.truncated ? " (first part only)" : ""}. The file is not stored.
                </p>
              </div>
              <Button variant="ghost" size="icon" className="size-8" aria-label="Remove file" onClick={() => setFile(null)}>
                <X className="size-4" />
              </Button>
            </div>
          ) : (
            <Button variant="secondary" loading={reading} onClick={() => inputRef.current?.click()}>
              <FileUp className="size-4" />
              {reading ? "Reading file…" : "Choose a PDF or TXT file"}
            </Button>
          )}
          {fileError ? (
            <p role="alert" className="mt-2 text-xs text-red">
              {fileError}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">Text-based files up to 4 MB. Scanned pages cannot be read.</p>
          )}
        </div>
      ) : mode === "document" ? (
        <Field label="Document" htmlFor="material-document" hint="PDF and TXT files from your Documents.">
          <Select id="material-document" value={documentId} onChange={(e) => setDocumentId(e.target.value)}>
            <option value="">Choose a document</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <Field label="Flashcard deck" htmlFor="material-deck">
          <Select id="material-deck" value={deckId} onChange={(e) => setDeckId(e.target.value)}>
            <option value="">Choose a deck</option>
            {(decks ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {value === null && mode === "text" && text.trim().length > 0 && text.trim().length < 40 ? (
        <p className="text-xs text-amber">Add a little more text so there is enough to work from.</p>
      ) : null}
    </div>
  );
}
