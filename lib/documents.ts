import "server-only";
import { and, asc, desc, eq, isNotNull, isNull } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { applications, documents, requirements } from "@/lib/db/schema";

export async function getDocuments(user: CurrentUser) {
  const rows = await db()
    .select({
      id: documents.id,
      name: documents.name,
      category: documents.category,
      contentType: documents.contentType,
      sizeBytes: documents.sizeBytes,
      applicationId: documents.applicationId,
      createdAt: documents.createdAt,
      hasText: isNotNull(documents.extractedText),
    })
    .from(documents)
    .where(and(eq(documents.userId, user.id), isNotNull(documents.uploadedAt)))
    .orderBy(desc(documents.createdAt));
  return rows;
}

/** Every requirement on an active application, with the application it belongs to. */
export async function getRequirementChecklist(user: CurrentUser) {
  return db()
    .select({
      id: requirements.id,
      name: requirements.name,
      status: requirements.status,
      documentId: requirements.documentId,
      applicationId: applications.id,
      institution: applications.institution,
      program: applications.program,
      category: applications.category,
      deadline: applications.deadline,
    })
    .from(requirements)
    .innerJoin(applications, eq(applications.id, requirements.applicationId))
    .where(and(eq(requirements.userId, user.id), isNull(applications.archivedAt)))
    .orderBy(asc(applications.deadline), asc(applications.institution), asc(requirements.createdAt));
}
