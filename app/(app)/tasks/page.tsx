import type { Metadata } from "next";
import { TaskBoard } from "@/components/tasks/board";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/dates";
import { getTasks } from "@/lib/planner";
import { getApplicationOptions } from "@/lib/queries";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const user = await requireOnboardedUser();
  const [tasks, applications] = await Promise.all([getTasks(user), getApplicationOptions(user.id)]);

  return (
    <>
      <PageHeader title="Tasks" description={formatDate(user.today, "long")} />
      <TaskBoard tasks={tasks} context={{ today: user.today, applications }} />
    </>
  );
}
