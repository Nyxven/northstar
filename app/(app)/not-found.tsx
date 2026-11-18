import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <EmptyState mascot="thinking"
      className="py-24"
      icon={<Compass />}
      title="We could not find that"
      description="It may have been deleted, or the link is not quite right."
      action={
        <Link href="/dashboard" className={buttonClass("primary")}>
          Back to dashboard
        </Link>
      }
    />
  );
}
