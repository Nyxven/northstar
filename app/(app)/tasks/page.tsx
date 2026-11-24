import type { Metadata } from "next";
import { PushPrompt } from "@/components/shell/push-toggle";
import { TaskBoard } from "@/components/tasks/board";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/dates";
import { getTasks } from "@/lib/planner";
import { pushPublicKey } from "@/lib/push";
import { getApplicationOptions } from "@/lib/queries";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const user = await requireOnboardedUser();
  const [tasks, applications] = await Promise.all([getTasks(user), getApplicationOptions(user.id)]);

  return (
    <>
      <PageHeader title="Tasks" description={formatDate(user.today, "long")} />
      <PushPrompt publicKey={pushPublicKey()} />
      <TaskBoard tasks={tasks} context={{ today: user.today, applications }} />
    </>
  );
}
