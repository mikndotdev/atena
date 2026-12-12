import { cn } from "cn";
import { PlusIcon } from "lucide-react";
import type { ComponentProps } from "react";

/** A dashed, see-through card that ends a list and adds to it. */
export function AddCard({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex min-h-16 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-card/30 text-sm font-bold text-muted-foreground transition-colors outline-none hover:border-primary hover:bg-card/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    >
      <PlusIcon aria-hidden className="size-4" />
      {children}
    </button>
  );
}
