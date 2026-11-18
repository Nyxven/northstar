import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PracticeList } from "@/components/practice/list";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { listPracticeTests } from "@/lib/practice";

export const metadata: Metadata = { title: "Practice tests" };

export default async function PracticePage() {
  const user = await requireOnboardedUser();
  const tests = await listPracticeTests(user.id);
  return (
    <>
      <PageHeader
        title="Practice tests"
        description="Timed mock exams with mixed question types. Written answers are graded with feedback, and your weak topics show up right away."
        actions={
          <Link href="/practice/new" className={buttonClass("primary")}>
            <Plus className="size-4" />
            New practice test
          </Link>
        }
      />
      <PracticeList
        tests={tests.map((t) => ({
          id: t.id,
          title: t.title,
          questions: t.questions,
          timeLimitMinutes: t.timeLimitMinutes,
          difficulty: t.difficulty,
          createdAt: t.createdAt.toISOString(),
          attempts: t.attempts,
          last: t.last,
          best: t.best,
        }))}
      />
    </>
  );
}
