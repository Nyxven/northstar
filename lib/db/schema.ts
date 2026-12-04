import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { BoardSection } from "@/lib/whiteboard";

const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ */
/* Accounts                                                            */
/* ------------------------------------------------------------------ */

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

export type PomodoroSettings = {
  focus: number;
  shortBreak: number;
  longBreak: number;
  longBreakEvery: number;
  sound: boolean;
};

export type NotificationPrefs = {
  deadlines: boolean;
  documents: boolean;
  exams: boolean;
  announcements: boolean;
  reviews: boolean;
  tasks: boolean;
  email: boolean;
};

/** Profile and preferences live together: one row per user. */
export const profiles = pgTable("profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull().default(""),
  gradeLevel: text("grade_level"),
  strand: text("strand"),
  targetCourse: text("target_course"),
  targetInstitutions: jsonb("target_institutions").$type<string[]>().notNull().default([]),
  targetScholarships: jsonb("target_scholarships").$type<string[]>().notNull().default([]),
  studyDays: jsonb("study_days").$type<number[]>().notNull().default([]),
  studyTime: text("study_time"),
  dailyGoalMinutes: integer("daily_goal_minutes").notNull().default(45),
  timezone: text("timezone").notNull().default("Asia/Manila"),
  customStatuses: jsonb("custom_statuses").$type<string[]>().notNull().default([]),
  pomodoro: jsonb("pomodoro").$type<PomodoroSettings>(),
  notificationPrefs: jsonb("notification_prefs").$type<NotificationPrefs>(),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  updatedAt: updatedAt(),
});

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("password_reset_tokens_user_idx").on(t.userId)],
);

/** Fixed-window counters for login, signup and AI rate limiting. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

/* ------------------------------------------------------------------ */
/* Admissions                                                          */
/* ------------------------------------------------------------------ */

export type AppLink = { label: string; url: string };

/**
 * One table covers college applications, CETs, scholarships and other
 * opportunities; `category` separates them. Scholarship-only fields
 * (organization, eligibility, coverage) are simply null elsewhere.
 */
export const applications = pgTable(
  "applications",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    category: text("category").notNull().default("college"),
    institution: text("institution").notNull(),
    program: text("program"),
    applicationType: text("application_type"),
    status: text("status").notNull().default("Interested"),
    opensOn: date("opens_on"),
    deadline: date("deadline"),
    examDate: date("exam_date"),
    website: text("website"),
    links: jsonb("links").$type<AppLink[]>().notNull().default([]),
    notes: text("notes"),
    organization: text("organization"),
    eligibility: text("eligibility"),
    coverage: text("coverage"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("applications_user_idx").on(t.userId, t.category),
    index("applications_deadline_idx").on(t.userId, t.deadline),
  ],
);

export const documents = pgTable(
  "documents",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id").references(() => applications.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    category: text("category").notNull().default("Other"),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    /** Pathname inside the private blob store. Never exposed to clients. */
    storageKey: text("storage_key").notNull(),
    extractedText: text("extracted_text"),
    /** Set once the browser confirms the upload finished. Unfinished rows are never listed. */
    uploadedAt: timestamp("uploaded_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("documents_user_idx").on(t.userId, t.createdAt)],
);

export const requirements = pgTable(
  "requirements",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id").references(() => applications.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    status: text("status").notNull().default("not_started"),
    dueDate: date("due_date"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("requirements_user_idx").on(t.userId, t.applicationId)],
);

/* ------------------------------------------------------------------ */
/* Productivity                                                        */
/* ------------------------------------------------------------------ */

export const tasks = pgTable(
  "tasks",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id").references(() => applications.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description"),
    dueDate: date("due_date"),
    priority: text("priority").notNull().default("medium"),
    category: text("category").notNull().default("Personal"),
    recurrence: text("recurrence").notNull().default("none"),
    /** Days before the due date to send a reminder. Null means on the day; -1 means never. */
    remindDays: integer("remind_days"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("tasks_user_idx").on(t.userId, t.completedAt, t.dueDate)],
);

export const subjects = pgTable(
  "study_subjects",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("blue"),
    createdAt: createdAt(),
  },
  (t) => [index("study_subjects_user_idx").on(t.userId)],
);

export const topics = pgTable(
  "study_topics",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    status: text("status").notNull().default("not_started"),
    createdAt: createdAt(),
  },
  (t) => [index("study_topics_subject_idx").on(t.subjectId)],
);

/** Calendar entries the user creates: review blocks, reminders, personal events. */
export const events = pgTable(
  "calendar_events",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    kind: text("kind").notNull().default("reminder"),
    day: date("day").notNull(),
    startTime: text("start_time"),
    endTime: text("end_time"),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("calendar_events_user_idx").on(t.userId, t.day)],
);

/**
 * Every unit of study: Pomodoro focus blocks, manually logged reviews,
 * flashcard sessions and quizzes. `localDate` is the calendar day in the
 * user's own timezone at the time the session ended, which is what keeps
 * streaks stable when the server and the student are in different zones.
 */
export const studySessions = pgTable(
  "study_sessions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
    topicId: uuid("topic_id").references(() => topics.id, { onDelete: "set null" }),
    taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),
    kind: text("kind").notNull().default("manual"),
    minutes: integer("minutes").notNull(),
    localDate: date("local_date").notNull(),
    note: text("note"),
    endedAt: timestamp("ended_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("study_sessions_user_idx").on(t.userId, t.localDate)],
);

/* ------------------------------------------------------------------ */
/* Flashcards and quizzes                                              */
/* ------------------------------------------------------------------ */

export const decks = pgTable(
  "flashcard_decks",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("flashcard_decks_user_idx").on(t.userId)],
);

export const cards = pgTable(
  "flashcards",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    deckId: uuid("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    front: text("front").notNull(),
    back: text("back").notNull(),
    position: integer("position").notNull().default(0),
    /* Spaced repetition state (SM-2 style). */
    dueAt: timestamp("due_at", { withTimezone: true }).notNull().defaultNow(),
    intervalDays: real("interval_days").notNull().default(0),
    ease: real("ease").notNull().default(2.5),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("flashcards_deck_idx").on(t.deckId, t.position), index("flashcards_due_idx").on(t.userId, t.dueAt)],
);

export const cardReviews = pgTable(
  "flashcard_reviews",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    deckId: uuid("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    rating: text("rating").notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("flashcard_reviews_user_idx").on(t.userId, t.reviewedAt)],
);

export const quizzes = pgTable(
  "quizzes",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject"),
    topic: text("topic"),
    difficulty: text("difficulty").notNull().default("Mixed"),
    source: text("source").notNull().default("topic"),
    createdAt: createdAt(),
  },
  (t) => [index("quizzes_user_idx").on(t.userId, t.createdAt)],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: id(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    type: text("type").notNull(),
    prompt: text("prompt").notNull(),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    answer: text("answer").notNull(),
    explanation: text("explanation"),
    topic: text("topic"),
  },
  (t) => [index("quiz_questions_quiz_idx").on(t.quizId, t.position)],
);

export type AttemptAnswer = { questionId: string; response: string; correct: boolean };

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    answers: jsonb("answers").$type<AttemptAnswer[]>().notNull().default([]),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("quiz_attempts_user_idx").on(t.userId, t.completedAt)],
);

/* ------------------------------------------------------------------ */
/* AI assistant                                                        */
/* ------------------------------------------------------------------ */

export const conversations = pgTable(
  "ai_conversations",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("New chat"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("ai_conversations_user_idx").on(t.userId, t.updatedAt)],
);

export const messages = pgTable(
  "ai_messages",
  {
    id: id(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("ai_messages_conversation_idx").on(t.conversationId, t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Admissions updates (shared across users)                            */
/* ------------------------------------------------------------------ */

export const announcements = pgTable(
  "announcements",
  {
    id: id(),
    /** sha256 of the normalised source URL: the dedupe key. */
    urlHash: text("url_hash").notNull().unique(),
    title: text("title").notNull(),
    institution: text("institution").notNull(),
    category: text("category").notNull().default("admissions"),
    summary: text("summary").notNull().default(""),
    eligibility: text("eligibility"),
    announcedOn: date("announced_on"),
    deadline: date("deadline"),
    /** Exact sentence from the source that states the deadline. */
    deadlineEvidence: text("deadline_evidence"),
    sourceUrl: text("source_url").notNull(),
    sourceName: text("source_name").notNull(),
    sourceType: text("source_type").notNull().default("news"),
    verification: text("verification").notNull().default("unverified"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("announcements_seen_idx").on(t.firstSeenAt),
    index("announcements_institution_idx").on(t.institution),
  ],
);

export const announcementStates = pgTable(
  "saved_announcements",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    announcementId: uuid("announcement_id")
      .notNull()
      .references(() => announcements.id, { onDelete: "cascade" }),
    saved: boolean("saved").notNull().default(false),
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.announcementId] })],
);

export type MonitorStats = {
  sourcesChecked: number;
  sourcesFailed: number;
  candidates: number;
  added: number;
  refreshed: number;
  skipped: number;
  notes: string[];
};

/** One date in an application cycle, with the sentence from the source that states it. */
export type PeriodMilestone = {
  label: string;
  date: string;
  kind: "opens" | "deadline" | "exam" | "results" | "other";
  evidence: string | null;
};

/**
 * The current application period of each school and scholarship in the catalog,
 * found by the daily deadline tracker. Shared by every student; the catalog id
 * is the key, so there is one current period per school.
 */
export const admissionPeriods = pgTable("admission_periods", {
  id: id(),
  sourceKey: text("source_key").notNull().unique(),
  /** e.g. "AY 2027-2028". */
  cycle: text("cycle"),
  opensOn: date("opens_on"),
  /** The last day to apply. */
  closesOn: date("closes_on"),
  milestones: jsonb("milestones").$type<PeriodMilestone[]>().notNull().default([]),
  /** Accepts applications all year, with no single deadline. */
  rolling: boolean("rolling").notNull().default(false),
  sourceUrl: text("source_url"),
  sourceName: text("source_name"),
  /** official (the school's or agency's own site) or unverified (news, reposts, social posts). */
  verification: text("verification").notNull().default("official"),
  note: text("note"),
  /** When the dates were last confirmed from a source. */
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  /** When the tracker last looked, whether or not it found anything new. */
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
});

export const monitorRuns = pgTable("monitor_runs", {
  id: id(),
  trigger: text("trigger").notNull().default("cron"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  stats: jsonb("stats").$type<MonitorStats>(),
  error: text("error"),
});

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    href: text("href"),
    /** Prevents the same reminder being created twice for one user. */
    dedupeKey: text("dedupe_key").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    emailedAt: timestamp("emailed_at", { withTimezone: true }),
    /** Set once sent to the student's devices as a push notification. */
    pushedAt: timestamp("pushed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("notifications_dedupe_idx").on(t.userId, t.dedupeKey),
    index("notifications_user_idx").on(t.userId, t.readAt, t.createdAt),
  ],
);

/** Browsers and installed apps that agreed to receive push notifications. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("push_subscriptions_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Whiteboard lessons                                                  */
/* ------------------------------------------------------------------ */

export const whiteboards = pgTable(
  "whiteboards",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    /** Each question asked on this board, with the steps Lumi wrote for it. */
    sections: jsonb("sections").$type<BoardSection[]>().notNull().default([]),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("whiteboards_user_idx").on(t.userId, t.updatedAt)],
);

/* ------------------------------------------------------------------ */
/* Study plans                                                         */
/* ------------------------------------------------------------------ */

/** 0 new, 1 shaky, 2 getting there, 3 solid. */
export type Mastery = 0 | 1 | 2 | 3;
export type PlanTopic = { name: string; summary: string; mastery: Mastery };

export const studyPlans = pgTable(
  "study_plans",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject"),
    examDate: date("exam_date"),
    dailyMinutes: integer("daily_minutes").notNull().default(45),
    studyDays: jsonb("study_days").$type<number[]>().notNull().default([]),
    topics: jsonb("topics").$type<PlanTopic[]>().notNull().default([]),
    /** "active" or "archived". */
    status: text("status").notNull().default("active"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("study_plans_user_idx").on(t.userId, t.status)],
);

export const studyPlanItems = pgTable(
  "study_plan_items",
  {
    id: id(),
    planId: uuid("plan_id")
      .notNull()
      .references(() => studyPlans.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    position: integer("position").notNull().default(0),
    topic: text("topic").notNull(),
    /** learn | flashcards | quiz | review | practice */
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    detail: text("detail"),
    minutes: integer("minutes").notNull().default(20),
    /** Where the activity lives once it has been created (a deck, quiz or practice test). */
    link: text("link"),
    doneAt: timestamp("done_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("study_plan_items_plan_idx").on(t.planId, t.date, t.position), index("study_plan_items_user_idx").on(t.userId, t.date)],
);

/* ------------------------------------------------------------------ */
/* Practice tests                                                      */
/* ------------------------------------------------------------------ */

export const practiceTests = pgTable(
  "practice_tests",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: uuid("plan_id").references(() => studyPlans.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    subject: text("subject"),
    topic: text("topic"),
    difficulty: text("difficulty").notNull().default("Mixed"),
    source: text("source").notNull().default("topic"),
    /** Null means untimed. */
    timeLimitMinutes: integer("time_limit_minutes"),
    createdAt: createdAt(),
  },
  (t) => [index("practice_tests_user_idx").on(t.userId, t.createdAt)],
);

export const practiceQuestions = pgTable(
  "practice_questions",
  {
    id: id(),
    testId: uuid("test_id")
      .notNull()
      .references(() => practiceTests.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    /** multiple_choice | true_false | short_answer | written */
    type: text("type").notNull(),
    prompt: text("prompt").notNull(),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    /** The correct option, or a model answer for written questions. */
    answer: text("answer").notNull(),
    /** Key points a full-marks answer covers (written and short answer). */
    rubric: text("rubric"),
    points: integer("points").notNull().default(1),
    topic: text("topic"),
    explanation: text("explanation"),
  },
  (t) => [index("practice_questions_test_idx").on(t.testId, t.position)],
);

export type PracticeAnswer = {
  questionId: string;
  response: string;
  points: number;
  maxPoints: number;
  feedback: string;
};

export const practiceAttempts = pgTable(
  "practice_attempts",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    testId: uuid("test_id")
      .notNull()
      .references(() => practiceTests.id, { onDelete: "cascade" }),
    score: real("score").notNull(),
    total: integer("total").notNull(),
    seconds: integer("seconds").notNull().default(0),
    answers: jsonb("answers").$type<PracticeAnswer[]>().notNull().default([]),
    createdAt: createdAt(),
  },
  (t) => [index("practice_attempts_test_idx").on(t.testId, t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Review tracker                                                      */
/* ------------------------------------------------------------------ */

/**
 * The student's progress on each review topic. Built-in topics (lib/review.ts)
 * are keyed "track/subject/section/topic"; topics the student adds are keyed
 * "custom:<uuid>" and carry their own name and place.
 */
export const reviewProgress = pgTable(
  "review_progress",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    itemKey: text("item_key").notNull(),
    status: text("status").notNull().default("not_started"),
    note: text("note"),
    /** The student's own link for the topic, shown beside the built-in sources. */
    url: text("url"),
    /** Only for topics the student added. */
    name: text("name"),
    subjectKey: text("subject_key"),
    sectionKey: text("section_key"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("review_progress_user_item_idx").on(t.userId, t.itemKey), index("review_progress_user_track_idx").on(t.userId, t.track)],
);
