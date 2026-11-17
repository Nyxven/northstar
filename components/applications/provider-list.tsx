"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Plus } from "lucide-react";
import { saveApplication } from "@/lib/actions/applications";
import type { ScholarshipProvider } from "@/lib/catalog";
import { hostname } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

/** Directory of scholarship providers. Each row only links to the official site; no dates are ever shown here. */
export function ProviderList({
  providers,
  tracked,
  verifiedOn,
}: {
  providers: ScholarshipProvider[];
  tracked: string[];
  verifiedOn: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [, startTransition] = React.useTransition();
  const trackedSet = new Set(tracked.map((t) => t.toLowerCase()));

  function track(provider: ScholarshipProvider) {
    setBusy(provider.id);
    startTransition(async () => {
      const result = await saveApplication({
        category: "scholarship",
        institution: provider.name,
        organization: provider.organization,
        website: provider.website,
        status: "Interested",
        links: [],
        withChecklist: true,
      });
      setBusy(null);
      if (!result.ok) return toast.error(result.error);
      toast.success("Added to your scholarships.");
      router.push(`/applications/${result.data.id}`);
    });
  }

  return (
    <>
      <Panel className="divide-y divide-line">
        {providers.map((p) => {
          const isTracked = trackedSet.has(p.name.toLowerCase());
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5">
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-sm font-medium">{p.name}</p>
                <p className="mt-0.5 text-xs text-muted">{p.organization}</p>
                <p className="mt-1 text-[13px] text-muted">{p.about}</p>
              </div>
              <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-accent-text hover:underline">
                {hostname(p.website)}
                <ExternalLink className="size-3" />
              </a>
              {isTracked ? (
                <span className="inline-flex h-8 items-center gap-1.5 px-2 text-xs text-green">
                  <Check className="size-3.5" />
                  Tracking
                </span>
              ) : (
                <Button variant="secondary" size="sm" loading={busy === p.id} onClick={() => track(p)}>
                  <Plus className="size-3.5" />
                  Track
                </Button>
              )}
            </div>
          );
        })}
      </Panel>
      <p className="mt-2 text-xs text-faint">
        Official links last checked {verifiedOn}. Northstar never lists amounts or dates here: application periods change every
        year, so read them on the provider&apos;s own site or in Updates, where each item links to its source.
      </p>
    </>
  );
}
