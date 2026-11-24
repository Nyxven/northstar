import { AppShell } from "@/components/shell/app-shell";
import { TimerProvider } from "@/components/timer/provider";
import { requireOnboardedUser } from "@/lib/auth/guard";
import { getApplicationOptions, getShellNotifications } from "@/lib/queries";
import { syncRemindersThrottled } from "@/lib/reminders";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOnboardedUser();
  /* Due reminders are created as soon as the app opens, not only by the daily job. */
  await syncRemindersThrottled(user);
  const [notifications, applicationOptions] = await Promise.all([
    getShellNotifications(user.id),
    getApplicationOptions(user.id),
  ]);

  return (
    <TimerProvider initialSettings={user.pomodoro}>
      <AppShell
        user={{ name: user.displayName, email: user.email }}
        notifications={notifications.items}
        unread={notifications.unread}
        taskContext={{ today: user.today, applications: applicationOptions }}
      >
        {children}
      </AppShell>
    </TimerProvider>
  );
}
