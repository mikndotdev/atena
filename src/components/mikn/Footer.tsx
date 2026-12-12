import React from "react";

import type { LucideIcon } from "lucide-react";
import type { IconType } from "@icons-pack/react-simple-icons";
import { MIKAN_OUTLINE, MIKAN_VIEWBOX } from "@/constants/mikanOutline";

export interface FooterProps {
  social: {
    name: string;
    href: string;
    icon: LucideIcon | IconType;
  }[];
  links: {
    name: string;
    children: {
      name: string;
      href: string;
    }[];
  }[];
  copyright?: string;
  className?: string;
  children?: React.ReactNode;
}

export const Footer: React.FC<FooterProps> = ({
  social,
  links,
  children,
  className,
  copyright,
}) => {
  const maxWidth = links.length < 4 ? "max-w-4xl" : "max-w-5xl";

  return (
    <footer className={className}>
      <div className={`mx-auto flex w-full ${maxWidth} flex-col justify-between`}>
        <div
          style={{
            gridTemplateColumns: `repeat(${links.length + 1}, minmax(0, 1fr))`,
          }}
          className="flex flex-col gap-4 px-4 pb-4 pt-7 lg:grid lg:gap-0 lg:px-0 lg:pb-7 lg:pt-9"
        >
          {links.map((item) => (
            <div key={item.name}>
              <h3 className="text-sm font-semibold tracking-wider text-footer-text">{item.name}</h3>
              <ul className="mt-2 space-y-1">
                {item.children.map((child) => (
                  <li key={child.name}>
                    <a
                      href={child.href}
                      className="text-sm tracking-wide text-steel transition-colors hover:text-footer-text"
                    >
                      {child.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {children}
        </div>
        <div>
          <div aria-hidden="true" className="mx-4 flex items-center gap-1.5 text-border lg:mx-0">
            <span className="h-[3px] flex-1 bg-current" />
            <span className="size-1 rotate-45 bg-current" />
            <span className="h-px w-3 bg-current" />
            <span className="size-[3px] rounded-full bg-current" />
            <svg viewBox={MIKAN_VIEWBOX} className="mx-0.5 size-4 fill-current">
              <path d={MIKAN_OUTLINE} />
            </svg>
            <span className="size-[3px] rounded-full bg-current" />
            <span className="h-px w-3 bg-current" />
            <span className="size-1 rotate-45 bg-current" />
            <span className="h-[3px] flex-1 bg-current" />
          </div>
          <div className="mx-4 py-2 lg:mx-0">
            <div className="mb-4 mt-1 flex w-full flex-col-reverse items-start justify-between gap-1 lg:m-0 lg:flex-row lg:items-center lg:gap-0">
              <p className="text-xs tracking-wider text-white">&copy; {copyright}</p>
              <div className="flex flex-row justify-start gap-1 lg:items-center">
                {social.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="rounded-full p-2 text-steel transition-colors hover:text-footer-text"
                  >
                    <item.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
Footer.displayName = "Footer";
