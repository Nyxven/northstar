"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { saveApplication } from "@/lib/actions/applications";
import { COMMON_REQUIREMENTS, INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import { CATEGORIES, type Category } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export type ApplicationDraft = {
  id?: string;
  category: Category;
  institution: string;
  program: string | null;
  applicationType: string | null;
  status: string;
  opensOn: string | null;
  deadline: string | null;
  examDate: string | null;
  website: string | null;
  links: { label: string; url: string }[];
  notes: string | null;
  organization: string | null;
  eligibility: string | null;
  coverage: string | null;
};

const EMPTY: ApplicationDraft = {
  category: "college",
  institution: "",
  program: null,
  applicationType: null,
  status: "Interested",
  opensOn: null,
  deadline: null,
  examDate: null,
  website: null,
  links: [],
  notes: null,
  organization: null,
  eligibility: null,
  coverage: null,
};

const LABELS: Record<Category, { name: string; namePlaceholder: string; program: string; programPlaceholder: string }> = {
  college: { name: "University", namePlaceholder: "e.g. University of the Philippines", program: "Degree or program", programPlaceholder: "e.g. BS Computer Science" },
  cet: { name: "University or testing body", namePlaceholder: "e.g. University of the Philippines", program: "Exam name", programPlaceholder: "e.g. UPCAT" },
  scholarship: { name: "Scholarship name", namePlaceholder: "e.g. DOST-SEI Undergraduate Scholarships", program: "Course it supports", programPlaceholder: "e.g. Any priority S&T course" },
  other: { name: "Opportunity", namePlaceholder: "e.g. Summer research program", program: "Details", programPlaceholder: "e.g. Track or strand" },
};

export function ApplicationDialog({
  open,
  onOpenChange,
  application,
  defaultCategory,
  statuses,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application?: ApplicationDraft | null;
  defaultCategory?: Category;
  statuses: string[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<ApplicationDraft>(EMPTY);
  const [withChecklist, setWithChecklist] = React.useState(true);
  const editing = Boolean(application?.id);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    setWithChecklist(true);
    setDraft(application ? { ...application, links: [...application.links] } : { ...EMPTY, category: defaultCategory ?? "college" });
  }, [open, application, defaultCategory]);

  const set = <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const labels = LABELS[draft.category];
  const suggestions =
    draft.category === "scholarship" ? SCHOLARSHIPS.map((s) => s.name) : draft.category === "other" ? [] : INSTITUTIONS.map((i) => i.name);

  /** Picking a known school or scholarship fills in its official website (and exam name), never any dates. */
  function onNameChange(value: string) {
    setDraft((d) => {
      const next = { ...d, institution: value };
      if (d.category === "scholarship") {
        const known = SCHOLARSHIPS.find((s) => s.name === value);
        if (known) {
          next.website = d.website || known.website;
          next.organization = d.organization || known.organization;
        }
      } else {
        const known = INSTITUTIONS.find((i) => i.name === value);
        if (known) {
          next.website = d.website || known.website;
          if (d.category === "cet" && known.exam && !d.program) next.program = known.exam;
        }
      }
      return next;
    });
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveApplication({
        ...draft,
        links: draft.links.filter((l) => l.label.trim() && l.url.trim()),
        withChecklist: !editing && withChecklist,
      });
      if (!result.ok) return setError(result.error);
      toast.success(editing ? "Changes saved." : "Added to your tracker.");
      onOpenChange(false);
      if (!editing) router.push(`/applications/${result.data.id}`);
    });
  }

  const checklistCount = (COMMON_REQUIREMENTS[draft.category] ?? []).length;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={editing ? "Edit details" : "Add to your tracker"}
      description={editing ? undefined : "Only the name is required. Add dates once the school announces them."}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="application-form" variant="primary" loading={pending}>
            {editing ? "Save changes" : "Add"}
          </Button>
        </>
      }
    >
      <form id="application-form" onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type" htmlFor="app-category">
            <Select id="app-category" value={draft.category} onChange={(e) => set("category", e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status" htmlFor="app-status">
            <Select id="app-status" value={draft.status} onChange={(e) => set("status", e.target.value)}>
              {[...new Set([...statuses, draft.status])].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label={labels.name} htmlFor="app-institution">
          <Input
            id="app-institution"
            value={draft.institution}
            onChange={(e) => onNameChange(e.target.value)}
            list="app-institution-options"
            maxLength={160}
            required
            autoFocus={!editing}
            placeholder={labels.namePlaceholder}
            autoComplete="off"
          />
          <datalist id="app-institution-options">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={labels.program} htmlFor="app-program" optional>
            <Input id="app-program" value={draft.program ?? ""} onChange={(e) => set("program", e.target.value)} maxLength={160} placeholder={labels.programPlaceholder} />
          </Field>
          {draft.category === "scholarship" ? (
            <Field label="Organization" htmlFor="app-organization" optional>
              <Input id="app-organization" value={draft.organization ?? ""} onChange={(e) => set("organization", e.target.value)} maxLength={160} placeholder="Who offers it" />
            </Field>
          ) : (
            <Field label="Application type" htmlFor="app-type" optional>
              <Input id="app-type" value={draft.applicationType ?? ""} onChange={(e) => set("applicationType", e.target.value)} maxLength={80} placeholder="e.g. Freshman, online" />
            </Field>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Opens" htmlFor="app-opens" optional>
            <Input id="app-opens" type="date" value={draft.opensOn ?? ""} onChange={(e) => set("opensOn", e.target.value || null)} />
          </Field>
          <Field label="Deadline" htmlFor="app-deadline" optional>
            <Input id="app-deadline" type="date" value={draft.deadline ?? ""} onChange={(e) => set("deadline", e.target.value || null)} />
          </Field>
          {draft.category !== "scholarship" ? (
            <Field label="Exam date" htmlFor="app-exam" optional>
              <Input id="app-exam" type="date" value={draft.examDate ?? ""} onChange={(e) => set("examDate", e.target.value || null)} />
            </Field>
          ) : null}
        </div>

        {draft.category === "scholarship" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eligibility" htmlFor="app-eligibility" optional hint="Copy this from the official announcement.">
              <Textarea id="app-eligibility" value={draft.eligibility ?? ""} onChange={(e) => set("eligibility", e.target.value)} maxLength={2000} rows={3} />
            </Field>
            <Field label="What it covers" htmlFor="app-coverage" optional hint="Tuition, stipend, allowances.">
              <Textarea id="app-coverage" value={draft.coverage ?? ""} onChange={(e) => set("coverage", e.target.value)} maxLength={1000} rows={3} />
            </Field>
          </div>
        ) : null}

        <Field label="Official website" htmlFor="app-website" optional>
          <Input id="app-website" type="url" inputMode="url" value={draft.website ?? ""} onChange={(e) => set("website", e.target.value)} maxLength={500} placeholder="https://" />
        </Field>

        <div className="space-y-2">
          <p className="text-[13px] font-medium">
            Other links <span className="text-xs font-normal text-faint">Optional</span>
          </p>
          {draft.links.map((link, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={link.label}
                onChange={(e) => set("links", draft.links.map((l, i) => (i === index ? { ...l, label: e.target.value } : l)))}
                placeholder="Label"
                aria-label={`Link ${index + 1} label`}
                maxLength={60}
                className="w-2/5"
              />
              <Input
                value={link.url}
                onChange={(e) => set("links", draft.links.map((l, i) => (i === index ? { ...l, url: e.target.value } : l)))}
                placeholder="https://"
                aria-label={`Link ${index + 1} address`}
                type="url"
                inputMode="url"
                maxLength={500}
              />
              <Button variant="ghost" size="icon" className="size-10" aria-label={`Remove link ${index + 1}`} onClick={() => set("links", draft.links.filter((_, i) => i !== index))}>
                <X className="size-4" />
              </Button>
            </div>
          ))}
          {draft.links.length < 8 ? (
            <Button variant="ghost" size="sm" className="-ml-2" onClick={() => set("links", [...draft.links, { label: "", url: "" }])}>
              <Plus className="size-4" />
              Add a link
            </Button>
          ) : null}
        </div>

        <Field label="Notes" htmlFor="app-notes" optional>
          <Textarea id="app-notes" value={draft.notes ?? ""} onChange={(e) => set("notes", e.target.value)} maxLength={5000} rows={3} />
        </Field>

        {!editing && checklistCount > 0 ? (
          <label className="flex items-start gap-3 rounded-xl border border-line px-3.5 py-3">
            <Checkbox checked={withChecklist} onChange={setWithChecklist} label="Start with a checklist of commonly required documents" className="mt-0.5" />
            <span className="text-[13px]">
              <span className="font-medium">Start with a checklist of {checklistCount} commonly required documents</span>
              <span className="mt-0.5 block text-xs text-muted">
                A starting point you can edit. Always confirm the exact requirements on the official website.
              </span>
            </span>
          </label>
        ) : null}

        {error ? (
          <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
            {error}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
