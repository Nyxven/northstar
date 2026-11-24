"use client";

import * as React from "react";
import { saveTask } from "@/lib/actions/tasks";
import { PRIORITIES, RECURRENCES, TASK_CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export type TaskFormContext = {
  today: string;
  applications: { id: string; label: string }[];
};

export type TaskDraft = {
  id?: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  category: string;
  recurrence: string;
  remindDays?: number | null;
  applicationId: string | null;
};

export const REMINDER_CHOICES = [
  { value: "0", label: "On the day" },
  { value: "1", label: "1 day before" },
  { value: "2", label: "2 days before" },
  { value: "3", label: "3 days before" },
  { value: "7", label: "1 week before" },
  { value: "-1", label: "Don't remind me" },
];

export function TaskDialog({
  open,
  onOpenChange,
  context,
  task,
  defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context: TaskFormContext;
  task?: TaskDraft | null;
  defaults?: Partial<TaskDraft>;
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [more, setMore] = React.useState(false);
  const formKey = `${task?.id ?? "new"}-${open}`;
  const initial: TaskDraft = task ?? {
    title: "",
    description: null,
    dueDate: context.today,
    priority: "medium",
    category: "Personal",
    recurrence: "none",
    applicationId: null,
    ...defaults,
  };

  React.useEffect(() => {
    if (open) {
      setError(null);
      setMore(Boolean(task?.description || task?.applicationId || (task && task.recurrence !== "none")));
    }
  }, [open, task]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    setError(null);
    startTransition(async () => {
      const result = await saveTask({
        id: task?.id,
        title: text("title"),
        description: text("description") || null,
        dueDate: text("dueDate") || null,
        priority: (text("priority") || "medium") as "high" | "medium" | "low",
        category: (text("category") || "Personal") as (typeof TASK_CATEGORIES)[number],
        recurrence: (text("recurrence") || initial.recurrence || "none") as "none" | "daily" | "weekly" | "monthly",
        remindDays: text("remindDays") ? Number(text("remindDays")) : (initial.remindDays ?? null),
        applicationId: text("applicationId") || initial.applicationId || null,
      });
      if (!result.ok) return setError(result.error);
      toast.success(task?.id ? "Task updated." : "Task added.");
      onOpenChange(false);
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={task?.id ? "Edit task" : "New task"}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" variant="primary" loading={pending}>
            {task?.id ? "Save changes" : "Add task"}
          </Button>
        </>
      }
    >
      <form id="task-form" key={formKey} onSubmit={onSubmit} className="space-y-4">
        <Field label="What needs to be done?" htmlFor="task-title">
          <Input id="task-title" name="title" defaultValue={initial.title} maxLength={160} required autoFocus placeholder="e.g. Request Form 137 from the registrar" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Due date" htmlFor="task-due" optional>
            <Input id="task-due" name="dueDate" type="date" defaultValue={initial.dueDate ?? ""} />
          </Field>
          <Field label="Remind me" htmlFor="task-remind">
            <Select id="task-remind" name="remindDays" defaultValue={String(initial.remindDays ?? 0)}>
              {REMINDER_CHOICES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority" htmlFor="task-priority">
            <Select id="task-priority" name="priority" defaultValue={initial.priority}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Category" htmlFor="task-category">
            <Select id="task-category" name="category" defaultValue={initial.category}>
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {more ? (
          <div className="animate-fade-in space-y-4">
            <Field label="Notes" htmlFor="task-description" optional>
              <Textarea id="task-description" name="description" defaultValue={initial.description ?? ""} maxLength={2000} rows={3} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Repeat" htmlFor="task-recurrence">
                <Select id="task-recurrence" name="recurrence" defaultValue={initial.recurrence}>
                  {RECURRENCES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Linked application" htmlFor="task-application" optional>
                <Select id="task-application" name="applicationId" defaultValue={initial.applicationId ?? ""}>
                  <option value="">None</option>
                  {context.applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setMore(true)} className="text-[13px] font-medium text-accent-text hover:underline">
            Add notes, repeat or link an application
          </button>
        )}

        {error ? (
          <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
            {error}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
