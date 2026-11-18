"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, BookOpenCheck, CalendarRange, FileText, FlaskConical, MessageSquarePlus, PanelLeft, PenLine, School, Square, Trash2, X, type LucideIcon } from "lucide-react";
import { deleteConversation } from "@/lib/actions/assistant";
import { completePlanItem } from "@/lib/actions/plans";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/field";
import { MASCOT_NAME, Mascot } from "@/components/ui/mascot";
import { Notice } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { CopyButton, Markdown } from "./markdown";

type Message = { id: string; role: "user" | "assistant"; content: string; error?: boolean };
type Conversation = { id: string; title: string; ago: string };

const STARTERS: { icon: LucideIcon; label: string; prompt: string }[] = [
  { icon: FlaskConical, label: "Explain", prompt: "Explain the difference between mitosis and meiosis simply" },
  { icon: CalendarRange, label: "Plan", prompt: "Make me a 2-week review plan for the math part of an entrance exam" },
  { icon: BookOpenCheck, label: "Practice", prompt: "Give me 5 practice questions on solving quadratic equations" },
  { icon: School, label: "Admissions", prompt: "What documents do Philippine colleges usually ask for?" },
];

export function AssistantChat({
  conversations,
  documents,
  aiReady,
  displayName,
  initialAsk,
  planItemId,
}: {
  conversations: Conversation[];
  documents: { id: string; name: string }[];
  aiReady: boolean;
  displayName: string;
  /** A question to send straight away (from a link, such as a study plan recall activity). */
  initialAsk?: string;
  planItemId?: string;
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
  const planRef = React.useRef(planItemId ?? null);
  const askedRef = React.useRef(false);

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
      if (planRef.current) {
        void completePlanItem({ itemId: planRef.current });
        planRef.current = null;
      }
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

  React.useEffect(() => {
    if (!initialAsk || !aiReady || askedRef.current) return;
    askedRef.current = true;
    window.history.replaceState(null, "", "/assistant");
    void send(initialAsk);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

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
          <Mascot mood={streaming ? "thinking" : "idle"} animated={false} className="size-7" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">
              {activeId ? (conversations.find((c) => c.id === activeId)?.title ?? "Conversation") : "New conversation"}
            </p>
            <p className="text-[11px] text-faint">{streaming ? `${MASCOT_NAME} is writing…` : `${MASCOT_NAME}, your study buddy`}</p>
          </div>
          {documents.length > 0 ? (
            <Select value={documentId} onChange={(e) => setDocumentId(e.target.value)} aria-label="Use one of your documents" className="w-32 shrink-0 sm:w-44 [&_select]:h-8 [&_select]:text-xs">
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
              <Mascot mood="happy" className="mx-auto size-24" />
              <h2 className="mt-3 text-xl font-semibold tracking-tight">
                Hi {displayName}! I&apos;m {MASCOT_NAME}.
              </h2>
              <p className="mt-1.5 text-[13px] text-muted">
                Ask me about any subject, paste notes to summarise, or pick one of your documents above. For admission dates, I&apos;ll point you to official sources.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button
                    key={s.prompt}
                    type="button"
                    onClick={() => void send(s.prompt)}
                    className="group rounded-xl border border-line bg-bg/40 px-3.5 py-3 text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent-soft"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent-text">
                      <s.icon className="size-3.5" />
                      {s.label}
                    </span>
                    <span className="mt-1 block text-[13px] text-muted group-hover:text-fg">{s.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-6">
              {items.map((m, index) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[14px] text-white">{m.content}</p>
                  </div>
                ) : (
                  <div key={m.id} className="flex gap-2.5 sm:gap-3">
                    <Mascot
                      mood={m.error ? "oops" : !m.content ? "thinking" : "idle"}
                      animated={!m.content && !m.error}
                      className="mt-0.5 size-8 shrink-0 sm:size-9"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-[11px] font-medium text-faint">{MASCOT_NAME}</p>
                      <div
                        className={cn(
                          "rounded-2xl rounded-tl-md border px-4 py-3 text-[14px]",
                          m.error ? "border-red/30 bg-red-soft text-red" : "border-line bg-raised",
                        )}
                      >
                        {m.content ? (
                          m.error ? (
                            <p>{m.content}</p>
                          ) : (
                            <Markdown text={m.content} streaming={streaming && m.id === items[items.length - 1]?.id} />
                          )
                        ) : (
                          <span className="inline-flex items-center gap-2 text-[13px] text-muted" aria-label={`${MASCOT_NAME} is thinking`}>
                            <span className="inline-flex gap-1">
                              {[0, 1, 2].map((d) => (
                                <span key={d} className="size-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: `${d * 120}ms` }} />
                              ))}
                            </span>
                            Thinking…
                          </span>
                        )}
                      </div>
                      {m.content && !m.error && !(streaming && m.id === items[items.length - 1]?.id) ? (
                        <div className="mt-1 flex justify-end gap-1">
                          {items[index - 1]?.role === "user" ? (
                            <Link
                              href={`/whiteboard?ask=${encodeURIComponent((items[index - 1]?.content ?? "").slice(0, 1500))}`}
                              className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                            >
                              <PenLine className="size-3.5" />
                              Explain on the whiteboard
                            </Link>
                          ) : null}
                          <CopyButton text={m.content} label="Copy answer" />
                        </div>
                      ) : null}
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
