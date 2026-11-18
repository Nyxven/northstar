import { Brain, ClipboardCheck, ClipboardList, Layers, PenLine, type LucideIcon } from "lucide-react";

export const KIND_META: Record<string, { label: string; icon: LucideIcon; tone: string; action: string }> = {
  learn: { label: "Learn on the whiteboard", icon: PenLine, tone: "bg-accent-soft text-accent-text", action: "Start lesson" },
  flashcards: { label: "Flashcards", icon: Layers, tone: "bg-[rgb(32_196_168/0.14)] text-[#1aa88f]", action: "Study cards" },
  quiz: { label: "Quick quiz", icon: ClipboardList, tone: "bg-amber-soft text-amber", action: "Take quiz" },
  review: { label: "Recall from memory", icon: Brain, tone: "bg-[rgb(169_155_255/0.16)] text-[#8b7cf6]", action: "Start recall" },
  practice: { label: "Practice test", icon: ClipboardCheck, tone: "bg-green-soft text-green", action: "Take test" },
};

export const MASTERY_META = [
  { label: "New", bar: "bg-line-strong", text: "text-muted" },
  { label: "Shaky", bar: "bg-red", text: "text-red" },
  { label: "Getting there", bar: "bg-amber", text: "text-amber" },
  { label: "Solid", bar: "bg-green", text: "text-green" },
] as const;

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
