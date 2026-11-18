"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { upload } from "@vercel/blob/client";
import {
  Download,
  Eye,
  FileImage,
  FileText,
  FolderOpen,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { setRequirementStatus } from "@/lib/actions/applications";
import { cancelUpload, deleteDocument, finalizeUpload, prepareUpload, updateDocument } from "@/lib/actions/documents";
import {
  ALLOWED_UPLOAD_TYPES,
  DOCUMENT_CATEGORIES,
  MAX_UPLOAD_BYTES,
  REQUIREMENT_DONE,
  REQUIREMENT_STATUSES,
} from "@/lib/constants";
import { cn, formatBytes, plural } from "@/lib/utils";
import { DateChip } from "@/components/applications/browser";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Badge, EmptyState, Notice, Panel, Progress, Segmented } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

type Category = (typeof DOCUMENT_CATEGORIES)[number];

export type DocumentRow = {
  id: string;
  name: string;
  category: string;
  contentType: string;
  sizeBytes: number;
  applicationId: string | null;
  uploaded: string;
};

export type ChecklistRow = {
  id: string;
  name: string;
  status: string;
  documentId: string | null;
  applicationId: string;
  applicationLabel: string;
  deadline: string | null;
};

type Pending = {
  key: string;
  file: File;
  category: Category;
  preview: string | null;
  error: string | null;
  progress: number | null;
};

const ACCEPT = Object.keys(ALLOWED_UPLOAD_TYPES).join(",");

function guessCategory(name: string): Category {
  const n = name.toLowerCase();
  if (/137|transcript|tor\b/.test(n)) return "Form 137 / Transcript";
  if (/report|card|grades?|138/.test(n)) return "Report card";
  if (/enrol/.test(n)) return "Certificate of enrollment";
  if (/moral/.test(n)) return "Good moral certificate";
  if (/birth|psa|nso/.test(n)) return "Birth certificate";
  if (/\bid\b|passport|identification/.test(n)) return "Identification";
  if (/essay|statement/.test(n)) return "Essay";
  if (/recommend|reco\b/.test(n)) return "Recommendation letter";
  if (/cert|award|diploma/.test(n)) return "Certificate / Award";
  if (/photo|2x2|picture/.test(n)) return "Photo";
  if (/review|notes|module|lesson/.test(n)) return "Study material";
  return "Other";
}

function validate(file: File): string | null {
  if (!ALLOWED_UPLOAD_TYPES[file.type]) return "Unsupported type. Use PDF, JPG, PNG, WEBP, DOC, DOCX or TXT.";
  if (file.size > MAX_UPLOAD_BYTES) return `Too large (${formatBytes(file.size)}). The limit is ${formatBytes(MAX_UPLOAD_BYTES)}.`;
  if (file.size === 0) return "This file is empty.";
  return null;
}

function FileIcon({ type }: { type: string }) {
  const Icon = type.startsWith("image/") ? FileImage : FileText;
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-hover text-muted">
      <Icon className="size-[18px]" strokeWidth={1.8} />
    </span>
  );
}

export function DocumentManager({
  documents,
  checklist,
  applications,
  storageReady,
  today,
}: {
  documents: DocumentRow[];
  checklist: ChecklistRow[];
  applications: { id: string; label: string }[];
  storageReady: boolean;
  today: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [tab, setTab] = React.useState<"files" | "checklist">("files");
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [queue, setQueue] = React.useState<Pending[]>([]);
  const [target, setTarget] = React.useState<string>("");
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [editing, setEditing] = React.useState<DocumentRow | null>(null);
  const [deleting, setDeleting] = React.useState<DocumentRow | null>(null);
  const [previewing, setPreviewing] = React.useState<DocumentRow | null>(null);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    const application = params.get("application");
    if (application && applications.some((a) => a.id === application)) setTarget(application);
    if (params.get("upload") === "1") {
      router.replace("/documents", { scroll: false });
      if (storageReady) inputRef.current?.click();
    }
  }, [params, router, applications, storageReady]);

  React.useEffect(() => {
    return () => queue.forEach((p) => p.preview && URL.revokeObjectURL(p.preview));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addFiles(files: FileList | File[]) {
    const next = Array.from(files)
      .slice(0, 10)
      .map<Pending>((file) => ({
        key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        category: guessCategory(file.name),
        preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
        error: validate(file),
        progress: null,
      }));
    setQueue((q) => [...q, ...next].slice(0, 10));
  }

  function removePending(key: string) {
    setQueue((q) => {
      const item = q.find((p) => p.key === key);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return q.filter((p) => p.key !== key);
    });
  }

  async function uploadAll() {
    const ready = queue.filter((p) => !p.error);
    if (ready.length === 0) return;
    setUploading(true);
    let succeeded = 0;
    for (const item of ready) {
      const patch = (change: Partial<Pending>) => setQueue((q) => q.map((p) => (p.key === item.key ? { ...p, ...change } : p)));
      patch({ progress: 0, error: null });
      const prepared = await prepareUpload({
        name: item.file.name,
        contentType: item.file.type,
        sizeBytes: item.file.size,
        category: item.category,
        applicationId: target || null,
      });
      if (!prepared.ok) {
        patch({ error: prepared.error, progress: null });
        continue;
      }
      try {
        await upload(prepared.data.pathname, item.file, {
          access: "private",
          handleUploadUrl: "/api/documents/upload",
          contentType: item.file.type,
          multipart: item.file.size > 6 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => patch({ progress: percentage }),
        });
        const finalized = await finalizeUpload({ id: prepared.data.id });
        if (!finalized.ok) {
          patch({ error: finalized.error, progress: null });
          continue;
        }
        succeeded++;
        if (item.preview) URL.revokeObjectURL(item.preview);
        setQueue((q) => q.filter((p) => p.key !== item.key));
      } catch (error) {
        await cancelUpload({ id: prepared.data.id });
        patch({ error: error instanceof Error ? `Upload failed: ${error.message}` : "Upload failed. Check your connection and try again.", progress: null });
      }
    }
    setUploading(false);
    if (succeeded > 0) {
      toast.success(`${plural(succeeded, "document")} uploaded.`);
      router.refresh();
    }
  }

  const filtered = documents.filter((d) => {
    if (category !== "all" && d.category !== category) return false;
    const needle = query.trim().toLowerCase();
    return !needle || d.name.toLowerCase().includes(needle) || d.category.toLowerCase().includes(needle);
  });
  const applicationLabel = (id: string | null) => applications.find((a) => a.id === id)?.label ?? null;
  const missing = checklist.filter((r) => !REQUIREMENT_DONE.has(r.status));
  const checklistGroups = React.useMemo(() => {
    const map = new Map<string, { label: string; deadline: string | null; rows: ChecklistRow[] }>();
    for (const row of checklist) {
      const group = map.get(row.applicationId);
      if (group) group.rows.push(row);
      else map.set(row.applicationId, { label: row.applicationLabel, deadline: row.deadline, rows: [row] });
    }
    return [...map.entries()];
  }, [checklist]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Section"
          value={tab}
          onChange={setTab}
          options={[
            { value: "files", label: `Files (${documents.length})` },
            { value: "checklist", label: `Checklist${missing.length ? ` (${missing.length} to go)` : ""}` },
          ]}
        />
      </div>

      {tab === "files" ? (
        <>
          {!storageReady ? (
            <Notice tone="amber" title="File storage is not connected yet" className="mb-5">
              Uploads need a private Vercel Blob store linked to this project (it provides <code>BLOB_READ_WRITE_TOKEN</code>).
              Everything else on this page works; you can still track requirements in the Checklist.
            </Notice>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
              }}
              className={cn(
                "mb-5 rounded-2xl border border-dashed px-5 py-7 text-center transition-colors duration-200",
                dragging ? "border-accent bg-accent-soft" : "border-line-strong bg-surface",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={ACCEPT}
                className="sr-only"
                aria-label="Choose files to upload"
                onChange={(e) => {
                  if (e.target.files?.length) addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <UploadCloud className="mx-auto size-6 text-accent-text" strokeWidth={1.7} aria-hidden="true" />
              <p className="mt-2.5 text-sm font-medium">
                Drop files here or{" "}
                <button type="button" onClick={() => inputRef.current?.click()} className="text-accent-text underline-offset-2 hover:underline">
                  browse
                </button>
              </p>
              <p className="mt-1 text-xs text-muted">PDF, JPG, PNG, WEBP, DOC, DOCX or TXT · up to {formatBytes(MAX_UPLOAD_BYTES)} each · private to your account</p>
            </div>
          )}

          {queue.length > 0 ? (
            <Panel className="mb-6 animate-fade-in overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                <p className="text-[13px] font-semibold">Ready to upload ({queue.length})</p>
                <div className="flex items-center gap-2">
                  <Select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Attach to application" className="w-52 [&_select]:h-8 [&_select]:text-xs">
                    <option value="">Not linked to an application</option>
                    {applications.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <ul className="divide-y divide-line">
                {queue.map((item) => (
                  <li key={item.key} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    {item.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.preview} alt="" className="size-9 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <FileIcon type={item.file.type} />
                    )}
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate text-[13.5px]">{item.file.name}</p>
                      {item.error ? (
                        <p className="text-xs text-red" role="alert">
                          {item.error}
                        </p>
                      ) : item.progress !== null ? (
                        <Progress value={item.progress} className="mt-1.5 max-w-48" label={`Uploading ${item.file.name}`} />
                      ) : (
                        <p className="text-xs text-faint">
                          {ALLOWED_UPLOAD_TYPES[item.file.type] ?? "File"} · {formatBytes(item.file.size)}
                        </p>
                      )}
                    </div>
                    <Select
                      value={item.category}
                      onChange={(e) => setQueue((q) => q.map((p) => (p.key === item.key ? { ...p, category: e.target.value as Category } : p)))}
                      aria-label={`Category for ${item.file.name}`}
                      disabled={uploading}
                      className="w-48 [&_select]:h-8 [&_select]:text-xs"
                    >
                      {DOCUMENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                    <Button variant="ghost" size="icon" className="size-8" aria-label={`Remove ${item.file.name}`} disabled={uploading} onClick={() => removePending(item.key)}>
                      <X className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
                <Button variant="ghost" disabled={uploading} onClick={() => queue.forEach((p) => removePending(p.key))}>
                  Clear
                </Button>
                <Button variant="primary" loading={uploading} disabled={queue.every((p) => p.error)} onClick={() => void uploadAll()}>
                  Upload {plural(queue.filter((p) => !p.error).length, "file")}
                </Button>
              </div>
            </Panel>
          ) : null}

          {documents.length > 0 ? (
            <div className="mb-3 flex flex-wrap gap-2">
              <div className="relative min-w-40 flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents" aria-label="Search documents" className="pl-9" />
              </div>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className="w-auto min-w-44">
                <option value="all">All categories</option>
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}

          <Panel className="overflow-hidden">
            {documents.length === 0 ? (
              <EmptyState mascot="idle" icon={<FolderOpen />} title="No documents yet" description="Keep your Form 137, report cards, certificates and essays here so they are ready when an application opens." />
            ) : filtered.length === 0 ? (
              <EmptyState title="No matches" description="Try a different search or category." />
            ) : (
              <ul className="divide-y divide-line">
                {filtered.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-hover/60">
                    <FileIcon type={d.contentType} />
                    <button type="button" onClick={() => setPreviewing(d)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-[13.5px] font-medium">{d.name}</span>
                      <span className="block truncate text-xs text-muted">
                        {[d.category, applicationLabel(d.applicationId), formatBytes(d.sizeBytes), d.uploaded].filter(Boolean).join(" · ")}
                      </span>
                    </button>
                    <a href={`/api/documents/${d.id}?download=1`} className="hidden size-8 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg sm:grid" aria-label={`Download ${d.name}`}>
                      <Download className="size-4" />
                    </a>
                    <Menu
                      trigger={
                        <Button variant="ghost" size="icon" className="size-8" aria-label={`More actions for ${d.name}`}>
                          <MoreHorizontal className="size-4" />
                        </Button>
                      }
                    >
                      <MenuItem icon={<Eye />} onSelect={() => setPreviewing(d)}>
                        Preview
                      </MenuItem>
                      <MenuItem icon={<Download />} onSelect={() => window.location.assign(`/api/documents/${d.id}?download=1`)}>
                        Download
                      </MenuItem>
                      <MenuItem icon={<Pencil />} onSelect={() => setEditing(d)}>
                        Rename or move
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem icon={<Trash2 />} danger onSelect={() => setDeleting(d)}>
                        Delete
                      </MenuItem>
                    </Menu>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      ) : checklist.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<FileText />}
            title="No requirements to track yet"
            description="Requirements live on each application. Add an application and Northstar can start you off with a checklist of commonly required documents."
            action={
              <Link href="/applications?new=1" className="text-[13px] font-medium text-accent-text hover:underline">
                Add an application
              </Link>
            }
          />
        </Panel>
      ) : (
        <div className="space-y-5">
          {checklistGroups.map(([applicationId, group]) => {
            const doneCount = group.rows.filter((r) => REQUIREMENT_DONE.has(r.status)).length;
            return (
              <section key={applicationId}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Link href={`/applications/${applicationId}`} className="text-[13px] font-semibold hover:text-accent-text">
                    {group.label}
                  </Link>
                  {group.deadline ? <DateChip date={group.deadline} today={today} label="Due" /> : null}
                  <span className="tabular ml-auto text-xs text-muted">
                    {doneCount}/{group.rows.length}
                  </span>
                </div>
                <Panel className="divide-y divide-line">
                  {group.rows.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 px-4 py-2.5">
                      <span className={cn("min-w-0 flex-1 truncate text-[13.5px]", REQUIREMENT_DONE.has(r.status) && "text-muted")}>{r.name}</span>
                      {!REQUIREMENT_DONE.has(r.status) && !r.documentId ? <Badge tone="amber">Missing</Badge> : null}
                      <Select
                        value={r.status}
                        onChange={(e) =>
                          startTransition(async () => {
                            const result = await setRequirementStatus({ id: r.id, status: e.target.value as (typeof REQUIREMENT_STATUSES)[number]["value"] });
                            if (!result.ok) toast.error(result.error);
                          })
                        }
                        aria-label={`Status of ${r.name}`}
                        className="w-36 [&_select]:h-8 [&_select]:text-xs"
                      >
                        {REQUIREMENT_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  ))}
                </Panel>
              </section>
            );
          })}
        </div>
      )}

      <EditDocumentDialog document={editing} applications={applications} onClose={() => setEditing(null)} />

      <Dialog open={Boolean(previewing)} onOpenChange={(open) => !open && setPreviewing(null)} title={previewing?.name ?? "Preview"} size="lg"
        footer={
          previewing ? (
            <>
              <a href={`/api/documents/${previewing.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9.5 items-center justify-center rounded-[10px] px-4 text-sm font-medium text-muted hover:bg-hover hover:text-fg">
                Open in new tab
              </a>
              <a href={`/api/documents/${previewing.id}?download=1`} className="inline-flex h-9.5 items-center justify-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover">
                <Download className="size-4" />
                Download
              </a>
            </>
          ) : null
        }
      >
        {previewing ? (
          previewing.contentType.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/documents/${previewing.id}`} alt={previewing.name} className="mx-auto max-h-[60dvh] rounded-lg object-contain" />
          ) : (
            <div className="py-8 text-center">
              <FileIcon type={previewing.contentType} />
              <p className="mt-3 text-sm text-muted">
                {previewing.contentType === "application/pdf" || previewing.contentType === "text/plain"
                  ? "Open this file in a new tab to read it."
                  : "This file type cannot be previewed in the browser. Download it to open it."}
              </p>
              <p className="mt-1 text-xs text-faint">
                {previewing.category} · {formatBytes(previewing.sizeBytes)} · Uploaded {previewing.uploaded}
              </p>
            </div>
          )
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="The file is permanently removed from storage. Requirements it was attached to stay on your checklist."
        loading={pending}
        onConfirm={() =>
          startTransition(async () => {
            if (!deleting) return;
            const result = await deleteDocument({ id: deleting.id });
            if (!result.ok) return toast.error(result.error);
            toast.success("Document deleted.");
            setDeleting(null);
          })
        }
      />
    </>
  );
}

function EditDocumentDialog({
  document,
  applications,
  onClose,
}: {
  document: DocumentRow | null;
  applications: { id: string; label: string }[];
  onClose: () => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!document) return;
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await updateDocument({
        id: document.id,
        name: String(form.get("name") ?? ""),
        category: String(form.get("category") ?? "Other") as Category,
        applicationId: String(form.get("applicationId") ?? "") || null,
      });
      if (!result.ok) return setError(result.error);
      toast.success("Document updated.");
      onClose();
    });
  }

  return (
    <Dialog
      open={Boolean(document)}
      onOpenChange={(open) => !open && onClose()}
      title="Rename or move"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="document-form" variant="primary" loading={pending}>
            Save
          </Button>
        </>
      }
    >
      {document ? (
        <form id="document-form" key={document.id} onSubmit={onSubmit} className="space-y-4">
          <Field label="Name" htmlFor="doc-name" error={error}>
            <Input id="doc-name" name="name" defaultValue={document.name} maxLength={160} required autoFocus />
          </Field>
          <Field label="Category" htmlFor="doc-category">
            <Select id="doc-category" name="category" defaultValue={document.category}>
              {DOCUMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Linked application" htmlFor="doc-application" optional>
            <Select id="doc-application" name="applicationId" defaultValue={document.applicationId ?? ""}>
              <option value="">None</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </Select>
          </Field>
        </form>
      ) : null}
    </Dialog>
  );
}
