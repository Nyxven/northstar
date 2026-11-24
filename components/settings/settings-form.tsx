"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { changePassword, deleteAccount } from "@/lib/actions/auth";
import { updateCustomStatuses, updateNotificationPrefs, updateProfile } from "@/lib/actions/profile";
import { DEFAULT_STATUSES, GRADE_LEVELS, STRANDS } from "@/lib/constants";
import { PushToggle } from "@/components/shell/push-toggle";
import { ThemePicker } from "@/components/shell/theme";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Switch } from "@/components/ui/field";
import { Badge, Notice, Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type Prefs = { deadlines: boolean; documents: boolean; exams: boolean; announcements: boolean; reviews: boolean; tasks: boolean; email: boolean };

const TIMEZONES = ["Asia/Manila", "Asia/Singapore", "Asia/Tokyo", "Asia/Dubai", "Europe/London", "America/Los_Angeles", "America/New_York", "Australia/Sydney"];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-b border-line py-7 first:pt-0 last:border-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {description ? <p className="mt-1 text-[13px] text-muted">{description}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function SettingsForm({
  profile,
  email,
  prefs,
  customStatuses,
  emailReady,
  pushKey,
}: {
  profile: { displayName: string; gradeLevel: string | null; strand: string | null; targetCourse: string | null; timezone: string };
  email: string;
  prefs: Prefs;
  customStatuses: string[];
  emailReady: boolean;
  pushKey: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [notif, setNotif] = React.useState(prefs);
  const [statuses, setStatuses] = React.useState(customStatuses);
  const [newStatus, setNewStatus] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const timezones = [...new Set([profile.timezone, ...TIMEZONES])];

  function savePrefs(next: Prefs) {
    setNotif(next);
    startTransition(async () => {
      const result = await updateNotificationPrefs(next);
      if (!result.ok) toast.error(result.error);
    });
  }

  function saveStatuses(next: string[]) {
    setStatuses(next);
    startTransition(async () => {
      const result = await updateCustomStatuses({ statuses: next });
      if (!result.ok) {
        toast.error(result.error);
        setStatuses(statuses);
      }
    });
  }

  return (
    <Panel className="p-5 sm:p-7">
      <Section title="Profile" description="How Northstar greets you and tailors explanations.">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setProfileError(null);
            startTransition(async () => {
              const result = await updateProfile({
                displayName: String(form.get("displayName") ?? ""),
                gradeLevel: (String(form.get("gradeLevel") ?? "") || null) as (typeof GRADE_LEVELS)[number] | null,
                strand: (String(form.get("strand") ?? "") || null) as (typeof STRANDS)[number] | null,
                targetCourse: String(form.get("targetCourse") ?? "") || null,
                timezone: String(form.get("timezone") ?? "Asia/Manila"),
              });
              if (!result.ok) return setProfileError(result.error);
              toast.success("Profile saved.");
              router.refresh();
            });
          }}
        >
          <Field label="Display name" htmlFor="s-name">
            <Input id="s-name" name="displayName" defaultValue={profile.displayName} maxLength={40} required />
          </Field>
          <Field label="Email" htmlFor="s-email" hint="Used to sign in.">
            <Input id="s-email" value={email} disabled />
          </Field>
          <Field label="Grade level" htmlFor="s-grade">
            <Select id="s-grade" name="gradeLevel" defaultValue={profile.gradeLevel ?? ""}>
              <option value="">Not set</option>
              {GRADE_LEVELS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Strand" htmlFor="s-strand">
            <Select id="s-strand" name="strand" defaultValue={profile.strand ?? ""}>
              <option value="">Not set</option>
              {STRANDS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Target course" htmlFor="s-course" optional>
            <Input id="s-course" name="targetCourse" defaultValue={profile.targetCourse ?? ""} maxLength={120} />
          </Field>
          <Field label="Timezone" htmlFor="s-tz" hint="Decides when your day (and streak) rolls over.">
            <Select id="s-tz" name="timezone" defaultValue={profile.timezone}>
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz.replace("_", " ")}
                </option>
              ))}
            </Select>
          </Field>
          {profileError ? <p role="alert" className="text-[13px] text-red sm:col-span-2">{profileError}</p> : null}
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" loading={pending}>
              Save profile
            </Button>
          </div>
        </form>
      </Section>

      <Section title="Appearance">
        <ThemePicker />
      </Section>

      <Section
        title="Notifications"
        description="Deadline and exam reminders arrive 14 days, 7 days and 2 days before. Each task can have its own reminder."
      >
        <div className="space-y-3">
          <div className="border-b border-line pb-3">
            <PushToggle publicKey={pushKey} />
          </div>
          {(
            [
              ["deadlines", "Application and scholarship deadlines"],
              ["exams", "Entrance exam dates"],
              ["documents", "Requirements still missing close to a deadline"],
              ["tasks", "Task reminders and overdue tasks"],
              ["reviews", "Scheduled review sessions"],
              ["announcements", "Highlight new admissions updates on the dashboard"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-4 text-[13.5px]">
              {label}
              <Switch checked={notif[key]} onChange={(v) => savePrefs({ ...notif, [key]: v })} label={label} />
            </label>
          ))}
          <div className="border-t border-line pt-3">
            <label className="flex items-center justify-between gap-4 text-[13.5px]">
              <span>
                Also email me a short digest
                {!emailReady ? <span className="block text-xs text-faint">Email is not set up on this Northstar yet.</span> : null}
              </span>
              <Switch checked={notif.email && emailReady} disabled={!emailReady} onChange={(v) => savePrefs({ ...notif, email: v })} label="Email digest" />
            </label>
          </div>
        </div>
      </Section>

      <Section title="Application statuses" description="Add your own statuses alongside the defaults.">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {DEFAULT_STATUSES.map((s) => (
            <Badge key={s}>{s}</Badge>
          ))}
          {statuses.map((s) => (
            <Badge key={s} tone="blue">
              {s}
              <button type="button" onClick={() => saveStatuses(statuses.filter((x) => x !== s))} aria-label={`Remove status ${s}`}>
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
        <form
          className="flex max-w-sm gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const value = newStatus.trim();
            if (!value || statuses.includes(value) || (DEFAULT_STATUSES as readonly string[]).includes(value)) return;
            setNewStatus("");
            saveStatuses([...statuses, value]);
          }}
        >
          <Input value={newStatus} onChange={(e) => setNewStatus(e.target.value)} placeholder="e.g. Interview scheduled" maxLength={40} aria-label="New status" />
          <Button type="submit" variant="secondary" disabled={!newStatus.trim()}>
            <Plus className="size-4" />
            Add
          </Button>
        </form>
      </Section>

      <Section title="Password" description="Changing it signs you out on every other device.">
        <form
          className="grid max-w-md gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const formEl = e.currentTarget;
            const form = new FormData(formEl);
            setPasswordError(null);
            startTransition(async () => {
              const result = await changePassword({ current: String(form.get("current") ?? ""), next: String(form.get("next") ?? "") });
              if (!result.ok) return setPasswordError(result.error);
              formEl.reset();
              toast.success("Password changed.");
            });
          }}
        >
          <Field label="Current password" htmlFor="s-current">
            <Input id="s-current" name="current" type="password" autoComplete="current-password" required />
          </Field>
          <Field label="New password" htmlFor="s-next" hint="At least 10 characters." error={passwordError}>
            <Input id="s-next" name="next" type="password" autoComplete="new-password" minLength={10} required />
          </Field>
          <div>
            <Button type="submit" variant="secondary" loading={pending}>
              Change password
            </Button>
          </div>
        </form>
      </Section>

      <Section title="Delete account" description="Permanently removes your account, tracker, files and study history.">
        <Button variant="danger" onClick={() => setDeleteOpen(true)}>
          Delete my account
        </Button>
      </Section>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your account?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="delete-form" variant="danger" loading={pending}>
              Delete everything
            </Button>
          </>
        }
      >
        <Notice tone="red" className="mb-4">
          This deletes all your applications, documents, tasks, decks, quizzes and study history. It cannot be undone.
        </Notice>
        <form
          id="delete-form"
          onSubmit={(e) => {
            e.preventDefault();
            const password = String(new FormData(e.currentTarget).get("password") ?? "");
            setDeleteError(null);
            startTransition(async () => {
              const result = await deleteAccount({ password });
              if (!result.ok) return setDeleteError(result.error);
              router.replace("/");
            });
          }}
        >
          <Field label="Enter your password to confirm" htmlFor="delete-password" error={deleteError}>
            <Input id="delete-password" name="password" type="password" autoComplete="current-password" required />
          </Field>
        </form>
      </Dialog>
    </Panel>
  );
}
