"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import {
  Bell,
  CheckCheck,
  FilePlus2,
  GraduationCap,
  Layers,
  ListPlus,
  LogOut,
  Menu as MenuIcon,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Settings,
  Timer,
  ClipboardCheck,
  ClipboardList,
  PenLine,
  Route,
} from "lucide-react";
import { logout } from "@/lib/actions/auth";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notifications";
import { greetingName } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { TaskDialog, type TaskFormContext } from "@/components/tasks/task-dialog";
import { clearTimerStorage, formatClock, useTimer } from "@/components/timer/provider";
import { buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Logo } from "@/components/ui/logo";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { InstallPrompt } from "./install-prompt";
import { ReminderPopup } from "./reminder-popup";
import { MOBILE_TABS, NAV, SECONDARY_NAV, isActive, type NavItem } from "./nav";
import { ThemeToggle } from "./theme";

function signOut() {
  clearTimerStorage();
  void logout();
}

export type ShellNotification = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  read: boolean;
  ago: string;
  type: string;
  createdAt: string;
};

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-9 items-center gap-3 rounded-[10px] px-3 text-[13.5px] transition-colors duration-200",
        active ? "bg-accent-soft font-medium text-fg" : "text-muted hover:bg-hover hover:text-fg",
      )}
    >
      <Icon
        className={cn("size-[17px] shrink-0 transition-colors", active ? "text-accent-text" : "text-faint group-hover:text-muted")}
        strokeWidth={1.9}
        aria-hidden="true"
      />
      {item.label}
    </Link>
  );
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="space-y-5">
      {NAV.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label ? (
            <p className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-faint">{group.label}</p>
          ) : null}
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function TimerPill() {
  const timer = useTimer();
  const pathname = usePathname();
  if (!timer.ready || timer.status === "idle" || pathname === "/focus") return null;
  const running = timer.status === "running";
  return (
    <div className="flex h-9 animate-fade-in items-center rounded-[10px] border border-line bg-surface pl-1 pr-3">
      <button
        type="button"
        onClick={running ? timer.pause : timer.start}
        className="grid size-7 place-items-center rounded-lg text-accent-text hover:bg-hover"
        aria-label={running ? "Pause timer" : "Resume timer"}
      >
        {running ? <Pause className="size-3.5" fill="currentColor" /> : <Play className="size-3.5" fill="currentColor" />}
      </button>
      <Link href="/focus" className="tabular flex items-center gap-2 pl-1 text-[13px] font-medium" aria-label="Open focus timer">
        {formatClock(timer.remainingMs)}
        <span className="hidden text-xs font-normal text-muted sm:inline">{timer.mode === "focus" ? "Focus" : "Break"}</span>
      </Link>
    </div>
  );
}

function NotificationBell({ items, unread }: { items: ShellNotification[]; unread: number }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [, startTransition] = React.useTransition();

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="relative grid size-9 place-items-center rounded-[10px] text-muted transition-colors duration-200 hover:bg-hover hover:text-fg"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-[18px]" />
          {unread > 0 ? (
            <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-4 text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-raised shadow-pop data-[state=open]:animate-fade-in"
        >
          <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
            <p className="text-[13px] font-semibold">Notifications</p>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => startTransition(async () => void (await markAllNotificationsRead({})))}
                className="flex items-center gap-1 text-xs text-muted hover:text-fg"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
            ) : null}
          </div>
          <div className="max-h-80 overflow-y-auto px-1.5 pb-1.5">
            {items.length === 0 ? (
              <p className="px-3 py-8 text-center text-[13px] text-muted">You are all caught up.</p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (!n.read) startTransition(async () => void (await markNotificationRead({ id: n.id })));
                    if (n.href) router.push(n.href);
                  }}
                  className="flex w-full gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-hover"
                >
                  <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-accent")} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[13px] leading-snug", n.read ? "text-muted" : "font-medium text-fg")}>{n.title}</span>
                    {n.body ? <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{n.body}</span> : null}
                    <span className="mt-1 block text-[11px] text-faint">{n.ago}</span>
                  </span>
                </button>
              ))
            )}
          </div>
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-line px-4 py-2.5 text-center text-xs font-medium text-accent-text hover:underline"
          >
            View all
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function QuickAdd({ onAddTask }: { onAddTask: () => void }) {
  const router = useRouter();
  return (
    <Menu
      trigger={
        <button type="button" className={buttonClass("primary", "sm", "h-9 px-3")} aria-label="Quick add">
          <Plus className="size-4" />
          <span className="hidden sm:inline">New</span>
        </button>
      }
    >
      <MenuItem icon={<ListPlus />} onSelect={onAddTask}>
        Task
      </MenuItem>
      <MenuItem icon={<GraduationCap />} onSelect={() => router.push("/applications?new=1")}>
        Application
      </MenuItem>
      <MenuItem icon={<FilePlus2 />} onSelect={() => router.push("/documents?upload=1")}>
        Document
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<PenLine />} onSelect={() => router.push("/whiteboard")}>
        Whiteboard question
      </MenuItem>
      <MenuItem icon={<Route />} onSelect={() => router.push("/plans/new")}>
        Study plan
      </MenuItem>
      <MenuItem icon={<ClipboardCheck />} onSelect={() => router.push("/practice/new")}>
        Practice test
      </MenuItem>
      <MenuItem icon={<Timer />} onSelect={() => router.push("/focus")}>
        Focus session
      </MenuItem>
      <MenuItem icon={<Layers />} onSelect={() => router.push("/flashcards/new")}>
        Flashcard deck
      </MenuItem>
      <MenuItem icon={<ClipboardList />} onSelect={() => router.push("/quizzes/new")}>
        Quiz
      </MenuItem>
      <MenuItem icon={<MessageCircle />} onSelect={() => router.push("/assistant")}>
        Ask the assistant
      </MenuItem>
    </Menu>
  );
}

function UserMenu({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const initial = (name.trim()[0] ?? email[0] ?? "N").toUpperCase();
  return (
    <Menu
      align="start"
      trigger={
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-200 hover:bg-hover"
          aria-label="Account menu"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[13px] font-semibold text-accent-text">
            {initial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium">{greetingName(name)}</span>
            <span className="block truncate text-[11px] text-faint">{email}</span>
          </span>
        </button>
      }
    >
      <MenuItem icon={<Settings />} onSelect={() => router.push("/settings")}>
        Settings
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={<LogOut />} onSelect={() => signOut()}>
        Sign out
      </MenuItem>
    </Menu>
  );
}

export function AppShell({
  user,
  notifications,
  unread,
  taskContext,
  children,
}: {
  user: { name: string; email: string };
  notifications: ShellNotification[];
  unread: number;
  taskContext: TaskFormContext;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);

  return (
    <div className="min-h-dvh lg:pl-60" style={{ backgroundImage: "var(--glow)", backgroundRepeat: "no-repeat" }}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface/70 backdrop-blur-xl lg:flex">
        <Link href="/dashboard" className="flex h-14 items-center px-5" aria-label="Northstar dashboard">
          <Logo />
        </Link>
        <div className="flex-1 overflow-y-auto px-3 pb-4 pt-2">
          <NavList pathname={pathname} />
        </div>
        <div className="border-t border-line p-2">
          <UserMenu name={user.name} email={user.email} />
        </div>
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg/80 px-4 backdrop-blur-xl sm:px-6 lg:border-transparent lg:bg-transparent lg:px-10 lg:backdrop-blur-none">
        <Link href="/dashboard" className="lg:hidden" aria-label="Northstar dashboard">
          <Logo showName={false} />
        </Link>
        <div className="flex-1" />
        <TimerPill />
        <QuickAdd onAddTask={() => setTaskOpen(true)} />
        <NotificationBell items={notifications} unread={unread} />
        <ThemeToggle />
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-2">
        <div key={pathname} className="animate-rise">
          {children}
        </div>
      </main>

      <InstallPrompt />
      <ReminderPopup items={notifications} />

      {/* Mobile tab bar */}
      <nav
        aria-label="Primary"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/90 backdrop-blur-xl lg:hidden"
      >
        {MOBILE_TABS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors",
                active ? "text-accent-text" : "text-faint",
              )}
            >
              <Icon className="size-5" strokeWidth={active ? 2.1 : 1.8} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            "flex h-14 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium",
            MOBILE_TABS.some((t) => isActive(pathname, t.href)) ? "text-faint" : "text-accent-text",
          )}
          aria-label="More sections"
        >
          <MenuIcon className="size-5" strokeWidth={1.8} aria-hidden="true" />
          More
        </button>
      </nav>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen} title="Northstar" description={`Signed in as ${user.email}`}>
        <div className="space-y-5 pb-2">
          <NavList pathname={pathname} onNavigate={() => setMoreOpen(false)} />
          <div className="space-y-0.5 border-t border-line pt-4">
            {SECONDARY_NAV.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} onNavigate={() => setMoreOpen(false)} />
            ))}
            <button
              type="button"
              onClick={() => signOut()}
              className="flex h-9 w-full items-center gap-3 rounded-[10px] px-3 text-[13.5px] text-muted hover:bg-hover hover:text-fg"
            >
              <LogOut className="size-[17px] text-faint" strokeWidth={1.9} />
              Sign out
            </button>
          </div>
        </div>
      </Dialog>

      <TaskDialog open={taskOpen} onOpenChange={setTaskOpen} context={taskContext} />
    </div>
  );
}
