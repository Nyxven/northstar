import { ArrowUpRight, FileText } from "lucide-react";
import manifest from "@/lib/reviewers.json";
import { Panel } from "@/components/ui/primitives";

const megabytes = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/**
 * The reviewer PDFs, one per subject. They are written in reviewers/src and
 * built by reviewers/build.mjs, which also refreshes lib/reviewers.json.
 */
export function ReviewerShelf() {
  if (!manifest.reviewers.length) return null;
  return (
    <Panel className="mb-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[15px] font-semibold">Reviewers</h2>
        <p className="text-[12.5px] text-muted">One PDF per subject, starting from the basics, with practice and answers. {manifest.edition}.</p>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {manifest.reviewers.map((r) => (
          <li key={r.slug}>
            <a
              href={`/reviewers/${r.slug}.pdf`}
              target="_blank"
              rel="noopener"
              title={r.subtitle}
              className="group flex items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-line-strong hover:bg-hover/40"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text">
                <FileText className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium">{r.title}</span>
                <span className="block text-[12px] text-muted tabular">
                  {r.pages} pages · {megabytes(r.bytes)}
                  <span className="sr-only"> PDF, opens in a new tab</span>
                </span>
              </span>
              <ArrowUpRight className="size-4 text-faint transition-colors group-hover:text-fg" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
