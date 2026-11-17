"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/action";
import { COMMON_REQUIREMENTS, INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import { GRADE_LEVELS, STRANDS } from "@/lib/constants";
import { isValidTimezone } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, profiles, requirements, subjects } from "@/lib/db/schema";

const name = z.string().trim().min(1, "Tell us what to call you.").max(40, "Keep your name under 40 characters.");
const shortList = z.array(z.string().trim().min(1).max(120)).max(12);

const onboardingSchema = z.object({
  displayName: name,
  gradeLevel: z.enum(GRADE_LEVELS),
  strand: z.enum(STRANDS),
  targetCourse: z.string().trim().max(120).optional(),
  institutions: shortList,
  exams: shortList,
  scholarships: shortList,
  studyDays: z.array(z.number().int().min(0).max(6)).max(7),
  dailyGoalMinutes: z.number().int().min(10).max(240),
  timezone: z.string().max(64).optional(),
});

/**
 * Saves the onboarding answers and turns them into a ready-to-use workspace:
 * one tracker entry per chosen school, exam and scholarship (each with an
 * editable checklist of commonly required documents) plus starter subjects.
 */
export const completeOnboarding = authed(onboardingSchema, async (user, input) => {
  const unique = (list: string[]) => [...new Set(list)];
  const chosenInstitutions = unique(input.institutions);
  const chosenExams = unique(input.exams);
  const chosenScholarships = unique(input.scholarships);

  await db()
    .update(profiles)
    .set({
      displayName: input.displayName,
      gradeLevel: input.gradeLevel,
      strand: input.strand,
      targetCourse: input.targetCourse || null,
      targetInstitutions: chosenInstitutions,
      targetScholarships: chosenScholarships,
      studyDays: unique(input.studyDays.map(String)).map(Number).sort(),
      dailyGoalMinutes: input.dailyGoalMinutes,
      timezone: input.timezone && isValidTimezone(input.timezone) ? input.timezone : user.timezone,
      onboardedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, user.id));

  /* Re-running onboarding (e.g. a double submit) must not duplicate entries. */
  if (user.onboarded) return;

  type NewApplication = typeof applications.$inferInsert;
  const rows: NewApplication[] = [];

  for (const institutionName of chosenInstitutions) {
    const known = INSTITUTIONS.find((i) => i.name === institutionName);
    rows.push({
      userId: user.id,
      category: "college",
      institution: institutionName,
      program: input.targetCourse || null,
      status: "Interested",
      website: known?.website ?? null,
    });
  }
  for (const examName of chosenExams) {
    const known = INSTITUTIONS.find((i) => i.exam === examName);
    rows.push({
      userId: user.id,
      category: "cet",
      institution: known?.name ?? examName,
      program: examName,
      status: "Interested",
      website: known?.website ?? null,
    });
  }
  for (const scholarshipName of chosenScholarships) {
    const known = SCHOLARSHIPS.find((s) => s.name === scholarshipName);
    rows.push({
      userId: user.id,
      category: "scholarship",
      institution: scholarshipName,
      organization: known?.organization ?? null,
      status: "Interested",
      website: known?.website ?? null,
    });
  }

  if (rows.length > 0) {
    const created = await db()
      .insert(applications)
      .values(rows)
      .returning({ id: applications.id, category: applications.category });
    const checklist = created.flatMap((app) =>
      (COMMON_REQUIREMENTS[app.category] ?? []).map((requirementName) => ({
        userId: user.id,
        applicationId: app.id,
        name: requirementName,
      })),
    );
    if (checklist.length > 0) await db().insert(requirements).values(checklist);
  }

  const existingSubjects = await db().select({ id: subjects.id }).from(subjects).where(eq(subjects.userId, user.id)).limit(1);
  if (existingSubjects.length === 0) {
    await db()
      .insert(subjects)
      .values([
        { userId: user.id, name: "Mathematics", color: "blue" },
        { userId: user.id, name: "Science", color: "teal" },
        { userId: user.id, name: "Language Proficiency", color: "violet" },
        { userId: user.id, name: "Reading Comprehension", color: "amber" },
      ]);
  }

  revalidatePath("/", "layout");
});

const profileSchema = z.object({
  displayName: name,
  gradeLevel: z.enum(GRADE_LEVELS).nullable(),
  strand: z.enum(STRANDS).nullable(),
  targetCourse: z.string().trim().max(120).nullable(),
  timezone: z.string().max(64).refine(isValidTimezone, "Choose a valid timezone."),
});

export const updateProfile = authed(profileSchema, async (user, input) => {
  await db()
    .update(profiles)
    .set({ ...input, targetCourse: input.targetCourse || null, updatedAt: new Date() })
    .where(eq(profiles.userId, user.id));
  revalidatePath("/", "layout");
});

const studyPrefsSchema = z.object({
  studyDays: z.array(z.number().int().min(0).max(6)).max(7),
  dailyGoalMinutes: z.number().int().min(10, "Set a goal of at least 10 minutes.").max(240, "Keep your daily goal at 4 hours or less."),
});

export const updateStudyPreferences = authed(studyPrefsSchema, async (user, input) => {
  await db()
    .update(profiles)
    .set({
      studyDays: [...new Set(input.studyDays)].sort(),
      dailyGoalMinutes: input.dailyGoalMinutes,
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, user.id));
  revalidatePath("/", "layout");
});

const pomodoroSchema = z.object({
  focus: z.number().int().min(1, "Focus must be at least 1 minute.").max(180, "Focus can be at most 180 minutes."),
  shortBreak: z.number().int().min(1).max(60),
  longBreak: z.number().int().min(1).max(90),
  longBreakEvery: z.number().int().min(2).max(10),
  sound: z.boolean(),
});

export const updatePomodoroSettings = authed(pomodoroSchema, async (user, input) => {
  await db().update(profiles).set({ pomodoro: input, updatedAt: new Date() }).where(eq(profiles.userId, user.id));
  revalidatePath("/", "layout");
  return input;
});

const notificationSchema = z.object({
  deadlines: z.boolean(),
  documents: z.boolean(),
  exams: z.boolean(),
  announcements: z.boolean(),
  reviews: z.boolean(),
  tasks: z.boolean(),
  email: z.boolean(),
});

export const updateNotificationPrefs = authed(notificationSchema, async (user, input) => {
  await db().update(profiles).set({ notificationPrefs: input, updatedAt: new Date() }).where(eq(profiles.userId, user.id));
  revalidatePath("/settings");
});

const statusesSchema = z.object({
  statuses: z.array(z.string().trim().min(1).max(40)).max(12, "You can add up to 12 custom statuses."),
});

export const updateCustomStatuses = authed(statusesSchema, async (user, input) => {
  await db()
    .update(profiles)
    .set({ customStatuses: [...new Set(input.statuses)], updatedAt: new Date() })
    .where(eq(profiles.userId, user.id));
  revalidatePath("/", "layout");
});
