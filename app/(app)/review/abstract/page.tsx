import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AbstractPractice } from "@/components/review/abstract-practice";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import type { PracticeKind } from "@/lib/review";

export const metadata: Metadata = { title: "Abstract reasoning practice" };

const KINDS: PracticeKind[] = ["figure", "matrix", "odd", "number", "letter"];

export default async function AbstractPracticePage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const [{ type }] = await Promise.all([searchParams, requireOnboardedUser()]);
  const initial = KINDS.includes(type as PracticeKind) ? (type as PracticeKind) : "mix";
  return (
    <>
      <Link href="/review?track=abstract" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" />
        Review tracker
      </Link>
      <PageHeader
        title="Abstract reasoning practice"
        description="Fresh questions every round: figure series, matrices, odd one out, and number and letter series. Each answer comes with the rule explained."
      />
      <AbstractPractice initial={initial} />
    </>
  );
}
