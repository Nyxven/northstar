"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authed } from "@/lib/action";
import type { CurrentUser } from "@/lib/auth/guard";
import { COMMON_REQUIREMENTS } from "@/lib/catalog";
import { CATEGORY_VALUES, REQUIREMENT_STATUS_VALUES } from "@/lib/constants";
import { isYmd } from "@/lib/dates";
import { db } from "@/lib/db";
import { applications, documents, requirements } from "@/lib/db/schema";
import { safeHttpUrl } from "@/lib/utils";

const uuid = z.string().uuid();
const optionalDate = z
  .string()
  .nullable()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || isYmd(v), "Choose a valid date.");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v ? v : null));
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || safeHttpUrl(v) !== null, "Links must start with https:// or http://");

const applicationSchema = z.object({
  id: uuid.optional(),
  category: z.enum(CATEGORY_VALUES),
  institution: z.string().trim().min(1, "Enter the school, exam or scholarship name.").max(160),
  program: optionalText(160),
  applicationType: optionalText(80),
  status: z.string().trim().min(1).max(40),
  opensOn: optionalDate,
  deadline: optionalDate,
  examDate: optionalDate,
  website: optionalUrl,
  links: z
    .array(z.object({ label: z.string().trim().min(1).max(60), url: z.string().trim().max(500) }))
    .max(8, "You can save up to 8 links.")
    .default([]),
  notes: optionalText(5000),
  organization: optionalText(160),
  eligibility: optionalText(2000),
  coverage: optionalText(1000),
  /** Only used when creating: start with the commonly required documents. */
  withChecklist: z.boolean().optional(),
});

async function requireOwnApplication(user: CurrentUser, id: string) {
  const rows = await db()
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, user.id)))
    .limit(1);
  const row = rows[0];
  if (!row) throw new ActionError("That application no longer exists.");
  return row;
}

export const saveApplication = authed(applicationSchema, async (user, input) => {
  if (input.opensOn && input.deadline && input.opensOn > input.deadline) {
    throw new ActionError("The opening date cannot be after the deadline.");
  }
  const links = input.links.flatMap((link) => {
    const url = safeHttpUrl(link.url);
    return url ? [{ label: link.label, url }] : [];
  });
  if (links.length !== input.links.length) throw new ActionError("Links must start with https:// or http://");

  const values = {
    category: input.category,
    institution: input.institution,
    program: input.program,
    applicationType: input.applicationType,
    status: input.status,
    opensOn: input.opensOn,
    deadline: input.deadline,
    examDate: input.examDate,
    website: input.website ? safeHttpUrl(input.website) : null,
    links,
    notes: input.notes,
    organization: input.organization,
    eligibility: input.eligibility,
    coverage: input.coverage,
    updatedAt: new Date(),
  };

  let id = input.id;
  if (id) {
    await requireOwnApplication(user, id);
    await db()
      .update(applications)
      .set(values)
      .where(and(eq(applications.id, id), eq(applications.userId, user.id)));
  } else {
    const created = await db()
      .insert(applications)
      .values({ ...values, userId: user.id })
      .returning({ id: applications.id });
    id = created[0]?.id;
    if (id && input.withChecklist) {
      const names = COMMON_REQUIREMENTS[input.category] ?? [];
      if (names.length > 0) {
        await db()
          .insert(requirements)
          .values(names.map((name) => ({ userId: user.id, applicationId: id as string, name })));
      }
    }
  }
  revalidatePath("/", "layout");
  return { id: id as string };
});

export const setApplicationStatus = authed(
  z.object({ id: uuid, status: z.string().trim().min(1).max(40) }),
  async (user, { id, status }) => {
    const updated = await db()
      .update(applications)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(applications.id, id), eq(applications.userId, user.id)))
      .returning({ id: applications.id });
    if (!updated[0]) throw new ActionError("That application no longer exists.");
    revalidatePath("/", "layout");
  },
);

export const setApplicationArchived = authed(z.object({ id: uuid, archived: z.boolean() }), async (user, { id, archived }) => {
  await db()
    .update(applications)
    .set({ archivedAt: archived ? new Date() : null, updatedAt: new Date() })
    .where(and(eq(applications.id, id), eq(applications.userId, user.id)));
  revalidatePath("/", "layout");
});

export const deleteApplication = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(applications).where(and(eq(applications.id, id), eq(applications.userId, user.id)));
  revalidatePath("/", "layout");
});

const saveNotesSchema = z.object({ id: uuid, notes: z.string().max(5000) });

export const saveApplicationNotes = authed(saveNotesSchema, async (user, { id, notes }) => {
  await db()
    .update(applications)
    .set({ notes: notes.trim() || null, updatedAt: new Date() })
    .where(and(eq(applications.id, id), eq(applications.userId, user.id)));
  revalidatePath(`/applications/${id}`);
});

/* ------------------------------ Requirements ------------------------------ */

const requirementSchema = z.object({
  applicationId: uuid.nullable(),
  name: z.string().trim().min(1, "Name the requirement.").max(160),
  dueDate: optionalDate,
});

export const addRequirement = authed(requirementSchema, async (user, input) => {
  if (input.applicationId) await requireOwnApplication(user, input.applicationId);
  await db().insert(requirements).values({
    userId: user.id,
    applicationId: input.applicationId,
    name: input.name,
    dueDate: input.dueDate,
  });
  revalidatePath("/", "layout");
});

export const addCommonRequirements = authed(z.object({ applicationId: uuid }), async (user, { applicationId }) => {
  const application = await requireOwnApplication(user, applicationId);
  const existing = await db()
    .select({ name: requirements.name })
    .from(requirements)
    .where(and(eq(requirements.applicationId, applicationId), eq(requirements.userId, user.id)));
  const have = new Set(existing.map((r) => r.name.toLowerCase()));
  const missing = (COMMON_REQUIREMENTS[application.category] ?? []).filter((name) => !have.has(name.toLowerCase()));
  if (missing.length > 0) {
    await db()
      .insert(requirements)
      .values(missing.map((name) => ({ userId: user.id, applicationId, name })));
  }
  revalidatePath("/", "layout");
  return { added: missing.length };
});

export const setRequirementStatus = authed(
  z.object({ id: uuid, status: z.enum(REQUIREMENT_STATUS_VALUES) }),
  async (user, { id, status }) => {
    await db()
      .update(requirements)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(requirements.id, id), eq(requirements.userId, user.id)));
    revalidatePath("/", "layout");
  },
);

export const linkRequirementDocument = authed(
  z.object({ id: uuid, documentId: uuid.nullable() }),
  async (user, { id, documentId }) => {
    if (documentId) {
      const owned = await db()
        .select({ id: documents.id })
        .from(documents)
        .where(and(eq(documents.id, documentId), eq(documents.userId, user.id)))
        .limit(1);
      if (!owned[0]) throw new ActionError("That document no longer exists.");
    }
    await db()
      .update(requirements)
      .set({ documentId, updatedAt: new Date() })
      .where(and(eq(requirements.id, id), eq(requirements.userId, user.id)));
    revalidatePath("/", "layout");
  },
);

export const deleteRequirement = authed(z.object({ id: uuid }), async (user, { id }) => {
  await db().delete(requirements).where(and(eq(requirements.id, id), eq(requirements.userId, user.id)));
  revalidatePath("/", "layout");
});

export const deleteRequirements = authed(z.object({ ids: z.array(uuid).min(1).max(100) }), async (user, { ids }) => {
  await db().delete(requirements).where(and(inArray(requirements.id, ids), eq(requirements.userId, user.id)));
  revalidatePath("/", "layout");
});
