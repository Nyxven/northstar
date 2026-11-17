import { cn } from "@/lib/utils";

/** The Northstar mark: an eight-point north star whose north ray is the longest, like a compass needle. */
export const STAR_PATH = "M12 1.2 L12.99 10.2 L15.54 9.06 L14.4 11.61 L21.6 12.6 L14.4 13.59 L15.54 16.14 L12.99 15 L12 23 L11.01 15 L8.46 16.14 L9.6 13.59 L2.4 12.6 L9.6 11.61 L8.46 9.06 L11.01 10.2Z";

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
      <span className="grid size-8 place-items-center rounded-[10px] bg-[linear-gradient(165deg,#22408a,#0a1430)] text-[#fff3d1] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_1px_rgb(255_255_255/0.06)]">
        <StarMark className="size-[18px]" />
      </span>
      {showName ? <span className="text-[15px] font-semibold tracking-tight">Northstar</span> : null}
    </span>
  );
}
