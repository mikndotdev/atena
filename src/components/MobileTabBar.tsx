import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { Link, matchPath } from "react-router";
import { GlassLens } from "@/components/liquid-glass/glass-lens";

export type TabItem = { name: string; href: string; match?: string | string[]; icon: LucideIcon };

const isCurrent = (item: TabItem, pathname: string) =>
  item.match
    ? [item.match].flat().some((pattern) => matchPath(pattern, pathname) !== null)
    : item.href === pathname;

/** Bottom tab bar for phones, with the liquid glass lens sliding between tabs. Hidden from md up. */
export function MobileTabBar({ items, pathname }: { items: TabItem[]; pathname: string }) {
  const current = items.find((item) => isCurrent(item, pathname))?.href ?? null;

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div
        data-glass-host=""
        aria-orientation="horizontal"
        className="relative isolate flex w-full items-center gap-1 rounded-full border bg-card/80 p-1 shadow-lg backdrop-blur-md"
      >
        <GlassLens value={current} orientation="horizontal" />
        {items.map(({ name, href, icon: Icon }) => {
          const selected = href === current;
          return (
            <Link
              key={href}
              to={href}
              data-glass-option=""
              aria-current={selected ? "page" : undefined}
              className={cn(
                "relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-bold transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring [[data-glass-moving]_&]:transition-none",
                selected
                  ? "text-primary-foreground [[data-glass-traveling]_&]:text-muted-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {selected && (
                <span
                  aria-hidden
                  data-glass-highlight=""
                  className="absolute inset-0 rounded-full bg-primary [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <Icon aria-hidden className="relative z-20 size-5" />
              <span className="relative z-20">{name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
