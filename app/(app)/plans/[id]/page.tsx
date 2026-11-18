import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlanView } from "@/components/plans/plan-view";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getPlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Study plan" };

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const user = await requireOnboardedUser();
  const data = await getPlan(user.id, id);
  if (!data) notFound();
  const { plan, items } = data;
  return (
    <PlanView
      key={plan.id}
      today={user.today}
      plan={{ id: plan.id, title: plan.title, subject: plan.subject, examDate: plan.examDate, status: plan.status, topics: plan.topics }}
      items={items.map((i) => ({
        id: i.id,
        date: i.date,
        topic: i.topic,
        kind: i.kind,
        title: i.title,
        detail: i.detail,
        minutes: i.minutes,
        link: i.link,
        done: Boolean(i.doneAt),
      }))}
    />
  );
}
