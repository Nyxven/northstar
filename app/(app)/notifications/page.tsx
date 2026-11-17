import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { NotificationList } from "@/components/shell/notification-list";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { timeAgo } from "@/lib/dates";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireOnboardedUser();
  const rows = await db().select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(100);

  return (
    <>
      <PageHeader title="Notifications" description="Reminders for deadlines, exams, missing documents, tasks and review sessions. Change what you receive in Settings." />
      <NotificationList items={rows.map((n) => ({ id: n.id, title: n.title, body: n.body, href: n.href, read: Boolean(n.readAt), ago: timeAgo(n.createdAt), type: n.type }))} />
    </>
  );
}
