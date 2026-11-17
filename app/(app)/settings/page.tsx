import type { Metadata } from "next";
import { SettingsForm } from "@/components/settings/settings-form";
import { PageHeader } from "@/components/ui/primitives";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { integrations } from "@/lib/env";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const p = user.profile;
  return (
    <>
      <PageHeader title="Settings" />
      <SettingsForm
        email={user.email}
        emailReady={integrations().email}
        prefs={user.notificationPrefs}
        customStatuses={p.customStatuses}
        profile={{ displayName: p.displayName, gradeLevel: p.gradeLevel, strand: p.strand, targetCourse: p.targetCourse, timezone: user.timezone }}
      />
    </>
  );
}
