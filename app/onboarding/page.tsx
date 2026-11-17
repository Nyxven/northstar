import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/flow";
import { requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Set up your Northstar" };

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.onboarded) redirect("/dashboard");
  return <OnboardingFlow initialName={user.displayName} />;
}
