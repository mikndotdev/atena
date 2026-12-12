import { cn } from "cn";
import { MIKAN_OUTLINE, MIKAN_VIEWBOX } from "@/constants/mikanOutline";

export function MikanLoading({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={MIKAN_VIEWBOX}
      fill="none"
      stroke="currentColor"
      strokeWidth={18}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block size-12 text-primary", className)}
    >
      <path d={MIKAN_OUTLINE} className="opacity-20" />
      <path
        d={MIKAN_OUTLINE}
        pathLength={1}
        strokeDasharray="1 2"
        className="animate-trace motion-reduce:animate-none"
      />
    </svg>
  );
}
