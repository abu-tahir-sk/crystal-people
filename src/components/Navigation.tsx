"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { cn } from "@/lib/cn";
import { EMPLOYEE_NAV, MANAGER_NAV, SHARED_NAV, type NavItem } from "@/lib/nav";
import { Wordmark } from "./Wordmark";

function Icon({ name }: { name: NavItem["icon"] }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "grid":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="5" height="5" rx="1" />
          <rect x="9" y="2" width="5" height="5" rx="1" />
          <rect x="2" y="9" width="5" height="5" rx="1" />
          <rect x="9" y="9" width="5" height="5" rx="1" />
        </svg>
      );
    case "list":
      return (
        <svg {...common}>
          <path d="M5.5 3.5h8M5.5 8h8M5.5 12.5h8" />
          <circle cx="2.6" cy="3.5" r=".8" fill="currentColor" stroke="none" />
          <circle cx="2.6" cy="8" r=".8" fill="currentColor" stroke="none" />
          <circle cx="2.6" cy="12.5" r=".8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "people":
      return (
        <svg {...common}>
          <circle cx="6" cy="5.5" r="2.3" />
          <path d="M2 13.2c0-2.1 1.8-3.4 4-3.4s4 1.3 4 3.4" />
          <path d="M11 4.2a2.1 2.1 0 0 1 0 4M12.4 13.2c0-1.4-.6-2.4-1.6-3" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M13.4 8.4c0 2.6-2.4 4.6-5.4 4.6-.7 0-1.4-.1-2-.3L2.6 13.6l.9-2.5A4.4 4.4 0 0 1 2.6 8.4C2.6 5.8 5 3.8 8 3.8s5.4 2 5.4 4.6Z" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M2.5 3.2h4.2c.7 0 1.3.6 1.3 1.3v8.6c0-.7-.6-1.3-1.3-1.3H2.5Z" />
          <path d="M13.5 3.2H9.3c-.7 0-1.3.6-1.3 1.3v8.6c0-.7.6-1.3 1.3-1.3h4.2Z" />
        </svg>
      );
  }
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-[34px] items-center gap-2.5 rounded-[6px] pl-3 pr-2.5 text-[12.5px] transition-colors",
        active
          ? "bg-white/[0.065] font-medium text-[#f6f2e6]"
          : "text-[#a9bdb1] hover:bg-white/[0.035] hover:text-[#ece8da]",
      )}
    >
      {active && (
        <span aria-hidden="true" className="absolute left-0 top-1/2 h-[15px] w-[2px] -translate-y-1/2 rounded-full bg-brass" />
      )}
      <span className={cn("transition-colors", active ? "text-brass" : "text-[#7f998c] group-hover:text-[#c2d3c7]")}>
        <Icon name={item.icon} />
      </span>
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export interface NavProps {
  role: "manager" | "employee";
  name: string;
  title: string;
  userId: string;
  cycleLabel: string;
  filed: number;
  total: number;
  live: boolean;
}

function useNav(role: "manager" | "employee") {
  return role === "manager" ? MANAGER_NAV : EMPLOYEE_NAV;
}

export function Sidebar({ role, name, title, cycleLabel, filed, total, live }: NavProps) {
  const pathname = usePathname();
  const primary = useNav(role);
  const isActive = (href: string) => {
    if (href === "/manager/reviews") return pathname.startsWith("/manager/review");
    return pathname === href || (href !== "/manager" && pathname.startsWith(`${href}/`));
  };
  const pct = total ? Math.min(100, (filed / total) * 100) : 0;

  return (
    <aside className="grain fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col bg-rail desk:flex">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center justify-between px-5 pb-5 pt-6">
          <Wordmark href={role === "manager" ? "/manager" : "/employee"} tone="light" />
        </div>

        <div className="mx-4 mb-6 rounded-[9px] border border-rail-line bg-white/[0.035] px-3.5 py-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7f998c]">Current cycle</span>
            <span className="num text-[10px] text-brass">
              {filed}/{total}
            </span>
          </div>
          <div className="mt-1.5 font-serif text-[19px] leading-none text-[#f2eee1]">{cycleLabel}</div>
          <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/[0.09]">
            <div
              className="h-full rounded-full bg-brass/90 transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.1em] text-[#7f998c]">
            <span>{Math.round(pct)}% filed</span>
            <span>{total - filed} open</span>
          </div>
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
          <div className="px-3 pb-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#6d8a7c]">
            {role === "manager" ? "Workspace" : "Your record"}
          </div>
          {primary.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
          <div className="mt-5 px-3 pb-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#6d8a7c]">
            Reference
          </div>
          {SHARED_NAV.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </nav>

        <div className="mt-4 border-t border-rail-line px-3 pb-4 pt-3">
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-rail-line bg-white/[0.05] font-mono text-[9.5px] font-medium tracking-[0.04em] text-[#dcc79a]"
            >
              {name
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0])
                .join("")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-medium leading-tight text-[#f0ece0]">{name}</div>
              <div className="truncate text-[10.5px] leading-tight text-[#8aa294]">{title}</div>
            </div>
          </div>

          <form action={signOut}>
            <button
              type="submit"
              className="mt-2 flex h-7 w-full items-center justify-between rounded-[5px] px-1.5 text-[11px] text-[#8aa294] transition-colors hover:bg-white/[0.05] hover:text-[#ece8da]"
            >
              <span>Sign out</span>
              <span aria-hidden="true" className="font-mono text-[10px]">
                →
              </span>
            </button>
          </form>

          <div className="mt-2 flex items-center gap-1.5 px-1.5 text-[9.5px] text-[#6d8a7c]">
            <span
              aria-hidden="true"
              className={cn("h-[4px] w-[4px] rounded-full", live ? "bg-[#9dc4a8]" : "bg-brass")}
            />
            {live ? "Connected to Supabase" : "Local demo store"}
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav({ role, cycleLabel }: { role: "manager" | "employee"; cycleLabel: string }) {
  const pathname = usePathname();
  const items = [...useNav(role), ...SHARED_NAV];
  const isActive = (href: string) =>
    pathname === href || (href !== "/manager" && href !== "/employee" && pathname.startsWith(`${href}/`));

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur desk:hidden">
      <div className="flex items-center justify-between px-5 py-3">
        <Wordmark href={role === "manager" ? "/manager" : "/employee"} compact />
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">{cycleLabel}</span>
      </div>
      <nav aria-label="Primary" className="-mt-1 flex gap-1 overflow-x-auto px-4 pb-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-[5px] px-2.5 py-1.5 text-[11.5px] transition-colors",
              isActive(item.href) ? "bg-pine-soft font-medium text-pine" : "text-muted hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
