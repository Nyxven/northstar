import type { Metadata } from "next";
import { ReviewerShelf } from "@/components/review/reviewers";
import { ReviewTracker } from "@/components/review/tracker";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { REVIEW_TRACKS } from "@/lib/review";
import { getReviewProgress } from "@/lib/review-progress";

export const metadata: Metadata = { title: "Review tracker" };

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const [{ track }, user] = await Promise.all([searchParams, requireOnboardedUser()]);
  const progress = await getReviewProgress(user.id);
  const initialTrack = REVIEW_TRACKS.some((t) => t.key === track) ? (track as string) : REVIEW_TRACKS[0]!.key;
  return (
    <>
      <PageHeader
        title="Review tracker"
        description="Every topic to review, with a source to learn it from. Mark what you've finished and see what's left."
      />
      <ReviewerShelf />
      <ReviewTracker progress={progress} initialTrack={initialTrack} />
    </>
  );
}
