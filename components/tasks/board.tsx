"use client";

import * as React from "react";
import Link from "next/link";
import { BellOff, BellRing, CircleCheckBig, MoreHorizontal, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { deleteTask, saveTask, toggleTask } from "@/lib/actions/tasks";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { DateChip } from "@/components/applications/browser";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Checkbox, Input } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { EmptyState, Panel, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { TaskDialog, type TaskDraft, type TaskFormContext } from "./task-dialog";

export type TaskRow = TaskDraft & { id: string; done: boolean; completedOn: string | null };
type Tab = "today" | "upcoming" | "overdue" | "done";

const PRIORITY_DOT: Record<string, string> = { high: "bg-red", medium: "bg-amber", low: "bg-faint" };
const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function TaskItem({
  task,
  today,
  applicationLabel,
  onEdit,
  onToggled,
  compact,
}: {
  task: TaskRow;
  today: string;
  applicationLabel?: string | null;
  onEdit?: () => void;
  onToggled?: (done: boolean) => void;
  compact?: boolean;
}) {
  const toast = useToast();
  const [, startTransition] = React.useTransition();
  const [optimisticDone, setOptimisticDone] = React.useState(task.done);
  React.useEffect(() => setOptimisticDone(task.done), [task.done]);

  function toggle(next: boolean) {
    setOptimisticDone(next);
    onToggled?.(next);
    startTransition(async () => {
      const result = await toggleTask({ id: task.id, done: next });
      if (!result.ok) {
        setOptimisticDone(!next);
        toast.error(result.error);
      }
    });
  }

  return (
    <li className={cn("group flex items-center gap-3 px-4 transition-colors hover:bg-hover/60", compact ? "py-2.5" : "py-3")}>
      <Checkbox checked={optimisticDone} onChange={toggle} label={`Mark "${task.title}" as ${optimisticDone ? "not done" : "done"}`} />
      <button type="button" onClick={onEdit} disabled={!onEdit} className="min-w-0 flex-1 text-left disabled:cursor-default">
        <span className={cn("flex items-center gap-2 text-[13.5px]", optimisticDone && "text-muted line-through")}>
          <span className={cn("size-1.5 shrink-0 rounded-full", PRIORITY_DOT[task.priority] ?? "bg-faint")} title={`${task.priority} priority`} />
          <span className="truncate">{task.title}</span>
          {task.recurrence !== "none" ? <Repeat className="size-3 shrink-0 text-faint" aria-label={`Repeats ${task.recurrence}`} /> : null}
          {task.dueDate && !task.done && (task.remindDays ?? 0) > 0 ? (
            <span title={`Reminder ${task.remindDays === 7 ? "1 week" : `${task.remindDays} day${task.remindDays === 1 ? "" : "s"}`} before`}>
              <BellRing className="size-3 shrink-0 text-accent-text" aria-label="Early reminder set" />
            </span>
          ) : null}
          {task.dueDate && !task.done && task.remindDays === -1 ? <BellOff className="size-3 shrink-0 text-faint" aria-label="No reminder" /> : null}
        </span>
        {!compact ? (
          <span className="mt-0.5 block truncate pl-3.5 text-xs text-faint">{[task.category, applicationLabel].filter(Boolean).join(" · ")}</span>
        ) : null}
      </button>
      {task.dueDate && !optimisticDone ? <DateChip date={task.dueDate} today={today} /> : null}
      {optimisticDone && task.completedOn && !compact ? <span className="text-xs text-faint">{formatDate(task.completedOn, "short")}</span> : null}
      {onEdit ? (
        <Menu
          trigger={
            <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${task.title}`}>
              <MoreHorizontal className="size-4" />
            </Button>
          }
        >
          <MenuItem icon={<Pencil />} onSelect={onEdit}>
            Edit
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={<Trash2 />}
            danger
            onSelect={() =>
              startTransition(async () => {
                const result = await deleteTask({ id: task.id });
                if (!result.ok) return toast.error(result.error);
                toast.success("Task deleted.");
              })
            }
          >
            Delete
          </MenuItem>
        </Menu>
      ) : null}
    </li>
  );
}

export function TaskBoard({ tasks, context }: { tasks: TaskRow[]; context: TaskFormContext }) {
  const toast = useToast();
  const { today } = context;
  const [tab, setTab] = React.useState<Tab>("today");
  const [quick, setQuick] = React.useState("");
  const [editing, setEditing] = React.useState<TaskRow | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  const open = tasks.filter((t) => !t.done);
  const byPriority = (a: TaskRow, b: TaskRow) =>
    (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999") || (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
  const groups: Record<Tab, TaskRow[]> = {
    today: open.filter((t) => t.dueDate === today).sort(byPriority),
    upcoming: open.filter((t) => !t.dueDate || t.dueDate > today).sort(byPriority),
    overdue: open.filter((t) => t.dueDate && t.dueDate < today).sort(byPriority),
    done: tasks.filter((t) => t.done).sort((a, b) => (b.completedOn ?? "").localeCompare(a.completedOn ?? "")),
  };
  const labelFor = (id: string | null) => context.applications.find((a) => a.id === id)?.label ?? null;

  function quickAdd(event: React.FormEvent) {
    event.preventDefault();
    const title = quick.trim();
    if (!title) return;
    setQuick("");
    startTransition(async () => {
      const result = await saveTask({
        title,
        dueDate: tab === "upcoming" ? null : today,
        priority: "medium",
        category: "Personal",
        recurrence: "none",
      });
      if (!result.ok) {
        setQuick(title);
        toast.error(result.error);
      }
    });
  }

  const empty: Record<Tab, { title: string; description: string }> = {
    today: { title: "Nothing due today", description: "Add a task above, or enjoy the breathing room." },
    upcoming: { title: "Nothing coming up", description: "Tasks with a later date, or no date, appear here." },
    overdue: { title: "No overdue tasks", description: "You are on top of things." },
    done: { title: "No completed tasks yet", description: "Finished tasks are kept here." },
  };

  return (
    <>
      <form onSubmit={quickAdd} className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Plus className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <Input
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            placeholder={tab === "upcoming" ? "Add a task for later and press Enter" : "Add a task for today and press Enter"}
            aria-label="Quick add task"
            maxLength={160}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="primary" loading={pending} disabled={!quick.trim()}>
          Add
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          More options
        </Button>
      </form>

      <Segmented
        label="Task list"
        value={tab}
        onChange={setTab}
        className="mb-4 max-w-full overflow-x-auto"
        options={[
          { value: "today", label: `Today${groups.today.length ? ` · ${groups.today.length}` : ""}` },
          { value: "upcoming", label: `Upcoming${groups.upcoming.length ? ` · ${groups.upcoming.length}` : ""}` },
          { value: "overdue", label: `Overdue${groups.overdue.length ? ` · ${groups.overdue.length}` : ""}` },
          { value: "done", label: "Completed" },
        ]}
      />

      <Panel className="overflow-hidden">
        {groups[tab].length === 0 ? (
          <EmptyState mascot="happy" icon={<CircleCheckBig />} title={empty[tab].title} description={empty[tab].description} />
        ) : (
          <ul className="divide-y divide-line">
            {groups[tab].map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                today={today}
                applicationLabel={labelFor(task.applicationId)}
                onEdit={() => {
                  setEditing(task);
                  setDialogOpen(true);
                }}
                onToggled={(done) => {
                  if (done && tab === "today" && groups.today.length === 1) fireConfetti();
                }}
              />
            ))}
          </ul>
        )}
      </Panel>
      {tab === "today" && groups.overdue.length > 0 ? (
        <p className="mt-3 text-xs text-muted">
          You also have{" "}
          <button type="button" onClick={() => setTab("overdue")} className="font-medium text-red hover:underline">
            {groups.overdue.length} overdue
          </button>
          . Deadlines for applications live in <Link href="/calendar" className="text-accent-text hover:underline">Calendar</Link>.
        </p>
      ) : null}

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} context={context} task={editing} defaults={tab === "upcoming" ? { dueDate: null } : undefined} />
    </>
  );
}
