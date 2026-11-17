import { cn } from "@/lib/utils";

/** The Northstar mark: a guiding star with a long north-south axis, like a compass needle. */
export const STAR_PATH = "M12 .75 14.2 9.8 21.25 12 14.2 14.2 12 23.25 9.8 14.2 2.75 12 9.8 9.8Z";

export function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", className)} fill="currentColor" aria-hidden="true">
      <path d={STAR_PATH} />
    </svg>
  );
}

export function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-8 place-items-center rounded-[10px] bg-accent text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
        <StarMark className="size-[18px]" />
      </span>
      {showName ? <span className="text-[15px] font-semibold tracking-tight">Northstar</span> : null}
    </span>
  );
}
