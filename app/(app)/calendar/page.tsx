import type { Metadata } from "next";
import { CalendarView } from "@/components/calendar/calendar-view";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getCalendar } from "@/lib/planner";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const user = await requireOnboardedUser();
  const { items, events, subjects } = await getCalendar(user);

  return (
    <>
      <PageHeader title="Calendar" description="Application deadlines, exam dates, tasks and your review schedule in one view." />
      <CalendarView items={items} events={events} subjects={subjects} today={user.today} />
    </>
  );
}
