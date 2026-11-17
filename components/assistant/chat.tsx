"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, FileText, MessageSquarePlus, PanelLeft, Square, Trash2, X } from "lucide-react";
import { deleteConversation } from "@/lib/actions/assistant";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/field";
import { StarMark } from "@/components/ui/logo";
import { Notice } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Markdown } from "./markdown";

type Message = { id: string; role: "user" | "assistant"; content: string; error?: boolean };
type Conversation = { id: string; title: string; ago: string };

const STARTERS = [
  "Explain the difference between mitosis and meiosis simply",
  "Make me a 2-week review plan for the math part of an entrance exam",
  "Give me 5 practice questions on solving quadratic equations",
  "What documents do Philippine colleges usually ask for?",
];

export function AssistantChat({
  conversations,
  documents,
  aiReady,
  displayName,
}: {
  conversations: Conversation[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
  displayName: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [items, setItems] = React.useState<Message[]>([]);
  const [draft, setDraft] = React.useState("");
  const [documentId, setDocumentId] = React.useState("");
  const [streaming, setStreaming] = React.useState(false);
  const [loadingHistory, setLoadingHistory] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: streaming ? "auto" : "smooth" });
  }, [items, streaming]);

  React.useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [draft]);

  async function open(id: string) {
    abortRef.current?.abort();
    setHistoryOpen(false);
    setActiveId(id);
    setLoadingHistory(true);
    try {
      const response = await fetch(`/api/assistant?id=${id}`);
      const data = (await response.json()) as { messages?: { id: string; role: string; content: string }[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not open that conversation.");
      setItems((data.messages ?? []).map((m) => ({ id: m.id, role: m.role === "assistant" ? "assistant" : "user", content: m.content })));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open that conversation.");
      setItems([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  function startNew() {
    abortRef.current?.abort();
    setActiveId(null);
    setItems([]);
    setHistoryOpen(false);
    inputRef.current?.focus();
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || streaming) return;
    setDraft("");
    const userMessage: Message = { id: `u-${Date.now()}`, role: "user", content: message };
    const replyId = `a-${Date.now()}`;
    setItems((list) => [...list, userMessage, { id: replyId, role: "assistant", content: "" }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const wasNew = !activeId;

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, message, documentId: documentId || null }),
        signal: controller.signal,
      });
      const newId = response.headers.get("X-Conversation-Id");
      if (newId) setActiveId(newId);
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "The assistant could not answer right now.");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setItems((list) => list.map((m) => (m.id === replyId ? { ...m, content: full } : m)));
      }
      if (!full.trim()) throw new Error("The assistant returned an empty answer. Please try again.");
    } catch (error) {
      if (controller.signal.aborted) {
        setItems((list) => list.map((m) => (m.id === replyId && !m.content ? { ...m, content: "Stopped.", error: true } : m)));
      } else {
        const text = error instanceof Error ? error.message : "Something went wrong.";
        setItems((list) => list.map((m) => (m.id === replyId ? { ...m, content: text, error: true } : m)));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      if (wasNew) router.refresh();
    }
  }

  const history = (
    <div className="flex h-full flex-col">
      <Button variant="secondary" onClick={startNew} className="mb-3 w-full justify-start">
        <MessageSquarePlus className="size-4" />
        New chat
      </Button>
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="px-2 py-4 text-xs text-faint">Your conversations are saved here.</p>
        ) : (
          conversations.map((c) => (
            <div key={c.id} className={cn("group flex items-center rounded-[10px]", c.id === activeId ? "bg-accent-soft" : "hover:bg-hover")}>
              <button type="button" onClick={() => void open(c.id)} className="min-w-0 flex-1 px-3 py-2 text-left">
                <span className="block truncate text-[13px]">{c.title}</span>
                <span className="block text-[11px] text-faint">{c.ago}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const result = await deleteConversation({ id: c.id });
                  if (!result.ok) return toast.error(result.error);
                  if (c.id === activeId) startNew();
                }}
                className="mr-1 grid size-7 shrink-0 place-items-center rounded-lg text-faint opacity-0 hover:text-red focus:opacity-100 group-hover:opacity-100"
                aria-label={`Delete conversation ${c.title}`}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="grid h-[calc(100dvh-10.5rem)] min-h-[28rem] gap-5 lg:h-[calc(100dvh-7rem)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden min-h-0 lg:block">{history}</aside>

      <section className="flex min-h-0 flex-col rounded-2xl border border-line bg-surface">
        <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
          <Button variant="ghost" size="icon" className="size-8 lg:hidden" aria-label="Show conversations" onClick={() => setHistoryOpen(true)}>
            <PanelLeft className="size-4" />
          </Button>
          <p className="min-w-0 flex-1 truncate text-[13px] font-medium">
            {activeId ? (conversations.find((c) => c.id === activeId)?.title ?? "Conversation") : "New conversation"}
          </p>
          {documents.length > 0 ? (
            <Select value={documentId} onChange={(e) => setDocumentId(e.target.value)} aria-label="Use one of your documents" className="w-44 [&_select]:h-8 [&_select]:text-xs">
              <option value="">No document</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {!aiReady ? (
            <Notice tone="amber" title="The assistant is not connected yet">
              It needs an AI provider key on the server (AI_API_KEY). Everything else in Northstar works without it.
            </Notice>
          ) : loadingHistory ? (
            <div className="space-y-4" aria-busy="true">
              <div className="skeleton ml-auto h-10 w-2/3" />
              <div className="skeleton h-24 w-5/6" />
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto flex h-full max-w-lg flex-col justify-center text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl bg-accent text-white">
                <StarMark className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">What are we studying, {displayName}?</h2>
              <p className="mt-1.5 text-[13px] text-muted">
                Ask about any subject, paste notes to summarise, or pick one of your documents above. For admission dates, I will point you to official sources.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button key={s} type="button" onClick={() => void send(s)} className="rounded-xl border border-line px-3.5 py-3 text-left text-[13px] text-muted transition-colors hover:border-line-strong hover:text-fg">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-6">
              {items.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[14px] text-white">{m.content}</p>
                  </div>
                ) : (
                  <div key={m.id} className="flex gap-3">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text">
                      <StarMark className="size-3.5" />
                    </span>
                    <div className={cn("min-w-0 flex-1 text-[14px]", m.error && "text-red")}>
                      {m.content ? (
                        m.error ? <p>{m.content}</p> : <Markdown text={m.content} />
                      ) : (
                        <span className="inline-flex gap-1 pt-2" aria-label="The assistant is thinking">
                          {[0, 1, 2].map((d) => (
                            <span key={d} className="size-1.5 animate-pulse rounded-full bg-muted" style={{ animationDelay: `${d * 150}ms` }} />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                ),
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <form
          className="border-t border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
        >
          {documentId ? (
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2 py-1 text-xs text-accent-text">
              <FileText className="size-3" />
              Using {documents.find((d) => d.id === documentId)?.name}
              <button type="button" onClick={() => setDocumentId("")} aria-label="Stop using this document">
                <X className="size-3" />
              </button>
            </p>
          ) : null}
          <div className="flex items-end gap-2 rounded-xl border border-line bg-bg/50 p-1.5 focus-within:border-accent">
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              rows={1}
              maxLength={8000}
              disabled={!aiReady}
              placeholder={aiReady ? "Ask anything. Shift + Enter for a new line." : "The assistant is not connected yet"}
              aria-label="Message the assistant"
              className="max-h-[200px] min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-faint"
            />
            {streaming ? (
              <Button variant="secondary" size="icon" className="size-9 shrink-0" aria-label="Stop the answer" onClick={() => abortRef.current?.abort()}>
                <Square className="size-3.5" fill="currentColor" />
              </Button>
            ) : (
              <Button type="submit" variant="primary" size="icon" className="size-9 shrink-0" aria-label="Send" disabled={!draft.trim() || !aiReady}>
                <ArrowUp className="size-4" />
              </Button>
            )}
          </div>
          <p className="mt-1.5 px-1 text-[11px] text-faint">The assistant can be wrong. Always confirm admissions details with the official source.</p>
        </form>
      </section>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen} title="Conversations">
        <div className="h-[60dvh]">{history}</div>
      </Dialog>
    </div>
  );
}
