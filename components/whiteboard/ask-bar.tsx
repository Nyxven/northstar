"use client";

import * as React from "react";
import { ArrowUp, Camera, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

/** Shrinks a photo in the browser so it uploads quickly and stays well under the size limit. */
async function photoToDataUrl(file: File, maxSide = 1400): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("unreadable"));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function AskBar({
  onAsk,
  disabled,
  placeholder = "Ask anything…",
  autoFocus,
  variant = "dock",
}: {
  onAsk: (question: string, image: string | null) => void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  variant?: "dock" | "hero";
}) {
  const toast = useToast();
  const [text, setText] = React.useState("");
  const [image, setImage] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const ready = !disabled && (text.trim().length > 0 || image);

  function submit() {
    if (!ready) return;
    onAsk(text.trim(), image);
    setText("");
    setImage(null);
  }

  /* Grow with the question, up to a few lines. */
  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  return (
    <div
      className={cn(
        "flex items-end gap-2 rounded-[26px] border p-2 pl-4 shadow-pop transition-colors",
        variant === "dock" ? "border-white/10 bg-[var(--wb-chrome)] text-[var(--wb-chrome-fg)]" : "border-line bg-surface text-fg",
      )}
    >
      {image ? (
        <span className="relative mb-1 shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the student's own photo */}
          <img src={image} alt="Your photo" className="size-10 rounded-lg object-cover" />
          <button
            type="button"
            onClick={() => setImage(null)}
            aria-label="Remove photo"
            className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-black/75 text-white"
          >
            <X className="size-3" />
          </button>
        </span>
      ) : null}
      <textarea
        ref={inputRef}
        value={text}
        rows={1}
        autoFocus={autoFocus}
        disabled={disabled}
        maxLength={2000}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={image ? "Add a note about the photo (optional)" : placeholder}
        aria-label="Ask Lumi a question"
        className={cn(
          "min-h-10 flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-5 outline-none disabled:opacity-60",
          variant === "dock" ? "placeholder:text-white/55" : "placeholder:text-faint",
        )}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            setImage(await photoToDataUrl(file));
            inputRef.current?.focus();
          } catch {
            toast.error("That photo could not be opened. Try a JPG or PNG.");
          }
        }}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={disabled}
        aria-label="Add a photo of the problem"
        title="Add a photo of the problem"
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-50",
          variant === "dock" ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-muted hover:bg-hover hover:text-fg",
        )}
      >
        <Camera className="size-5" />
      </button>
      <button
        type="button"
        onClick={submit}
        disabled={!ready}
        aria-label="Ask Lumi"
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,opacity,transform] active:scale-95 disabled:opacity-40",
          variant === "dock" ? "bg-white text-[var(--wb-chrome)]" : "bg-accent text-white",
        )}
      >
        <ArrowUp className="size-5" />
      </button>
    </div>
  );
}
