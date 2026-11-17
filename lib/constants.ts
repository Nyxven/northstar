export const CATEGORIES = [
  { value: "college", label: "College application", plural: "College applications" },
  { value: "cet", label: "Entrance exam", plural: "Entrance exams" },
  { value: "scholarship", label: "Scholarship", plural: "Scholarships" },
  { value: "other", label: "Other opportunity", plural: "Other opportunities" },
] as const;
export type Category = (typeof CATEGORIES)[number]["value"];
export const CATEGORY_VALUES = ["college", "cet", "scholarship", "other"] as const;

export function categoryLabel(value: string) {
  return CATEGORIES.find((c) => c.value === value)?.label ?? "Other opportunity";
}

export const DEFAULT_STATUSES = [
  "Interested",
  "Not yet open",
  "Open",
  "Preparing requirements",
  "Submitted",
  "Under review",
  "Accepted",
  "Waitlisted",
  "Rejected",
  "Closed",
] as const;

/** Statuses that mean there is nothing left for the student to do. */
export const SETTLED_STATUSES = new Set<string>([
  "Submitted",
  "Under review",
  "Accepted",
  "Waitlisted",
  "Rejected",
  "Closed",
]);

export type Tone = "neutral" | "blue" | "amber" | "green" | "red";

export function statusTone(status: string): Tone {
  switch (status) {
    case "Open":
    case "Preparing requirements":
      return "blue";
    case "Submitted":
    case "Under review":
    case "Waitlisted":
      return "amber";
    case "Accepted":
      return "green";
    case "Rejected":
      return "red";
    default:
      return "neutral";
  }
}

export const REQUIREMENT_STATUSES = [
  { value: "not_started", label: "Not started" },
  { value: "requested", label: "Requested" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "submitted", label: "Submitted" },
] as const;
export const REQUIREMENT_STATUS_VALUES = ["not_started", "requested", "in_progress", "completed", "submitted"] as const;
export const REQUIREMENT_DONE = new Set<string>(["completed", "submitted"]);

export function requirementLabel(value: string) {
  return REQUIREMENT_STATUSES.find((s) => s.value === value)?.label ?? "Not started";
}

export function requirementTone(value: string): Tone {
  if (value === "submitted" || value === "completed") return "green";
  if (value === "in_progress") return "blue";
  if (value === "requested") return "amber";
  return "neutral";
}

export const DOCUMENT_CATEGORIES = [
  "Form 137 / Transcript",
  "Report card",
  "Certificate of enrollment",
  "Good moral certificate",
  "Birth certificate",
  "Identification",
  "Certificate / Award",
  "Essay",
  "Recommendation letter",
  "Photo",
  "Study material",
  "Other",
] as const;

export const ALLOWED_UPLOAD_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WEBP",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "text/plain": "TXT",
};
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const PRIORITIES = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
] as const;
export const PRIORITY_VALUES = ["high", "medium", "low"] as const;

export const TASK_CATEGORIES = ["Application", "Document", "Study", "Scholarship", "Personal"] as const;

export const RECURRENCES = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Every day" },
  { value: "weekly", label: "Every week" },
  { value: "monthly", label: "Every month" },
] as const;
export const RECURRENCE_VALUES = ["none", "daily", "weekly", "monthly"] as const;

export const EVENT_KINDS = [
  { value: "review", label: "Review session" },
  { value: "reminder", label: "Reminder" },
  { value: "personal", label: "Personal" },
] as const;
export const EVENT_KIND_VALUES = ["review", "reminder", "personal"] as const;

export const TOPIC_STATUSES = [
  { value: "not_started", label: "Not started" },
  { value: "learning", label: "Learning" },
  { value: "reviewing", label: "Reviewing" },
  { value: "mastered", label: "Confident" },
] as const;
export const TOPIC_STATUS_VALUES = ["not_started", "learning", "reviewing", "mastered"] as const;

export const SUBJECT_COLORS = ["blue", "sky", "teal", "green", "amber", "rose", "violet"] as const;

export const GRADE_LEVELS = ["Grade 10", "Grade 11", "Grade 12", "Gap year / Graduate"] as const;
export const STRANDS = ["STEM", "ABM", "HUMSS", "GAS", "TVL", "Arts and Design", "Sports", "Not sure yet"] as const;

export const DEFAULT_POMODORO = { focus: 25, shortBreak: 5, longBreak: 15, longBreakEvery: 4, sound: true };
export const DEFAULT_NOTIFICATION_PREFS = {
  deadlines: true,
  documents: true,
  exams: true,
  announcements: true,
  reviews: true,
  tasks: true,
  email: false,
};

/** A day counts toward the streak once this many minutes are logged. */
export const STREAK_MIN_MINUTES = 10;

/** Felicity is greeted with a nickname. Applies to that exact display name only. */
export function greetingName(displayName: string) {
  const name = displayName.trim();
  if (name.toLowerCase() === "felicity") return "Feli :)";
  return name || "there";
}
