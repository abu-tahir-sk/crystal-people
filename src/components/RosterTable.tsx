"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import { cn } from "@/lib/cn";
import { Delta } from "./ui";

export interface RosterRow {
  id: string;
  name: string;
  title: string;
  department: string;
  href: string;
  output: number | null;
  attendance: number | null;
  teamwork: number | null;
  average: number | null;
  delta: number | null;
  filed: boolean;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "filed", label: "Filed" },
] as const;

const DIMS = [
  { key: "output" as const, label: "Output", bar: "bg-graphite/55" },
  { key: "attendance" as const, label: "Attend.", bar: "bg-amber/60" },
  { key: "teamwork" as const, label: "Team", bar: "bg-pine/55" },
];

function ScoreCell({ value }: { value: number | null }) {
  if (value === null) return <span className="num text-[11.5px] text-muted/45">—</span>;
  return (
    <span
      className={cn(
        "num text-[12.5px] leading-none transition-colors",
        value <= 2 ? "text-rust" : value >= 5 ? "text-pine" : "text-ink-soft",
      )}
    >
      {value}
    </span>
  );
}

export function RosterTable({ rows, showFilters = true }: { rows: RosterRow[]; showFilters?: boolean }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === "pending" && row.filed) return false;
      if (filter === "filed" && !row.filed) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.department.toLowerCase().includes(q)
      );
    });
  }, [rows, filter, query]);

  const pendingCount = rows.filter((r) => !r.filed).length;

  return (
    <div className="card overflow-hidden">
      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
          <div className="seg" role="group" aria-label="Filter the roster">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
                data-active={filter === item.key}
                className="seg-item"
              >
                {item.label}
                {item.key === "pending" && pendingCount > 0 && (
                  <span className="num ml-1.5 text-[10px] text-amber">{pendingCount}</span>
                )}
              </button>
            ))}
          </div>

          <div className="relative ml-auto w-full sm:w-[210px]">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a person…"
              aria-label="Search the roster"
              className="h-[34px] w-full rounded-[7px] border border-line bg-surface pl-8 pr-2.5 text-[12px] text-ink transition-colors placeholder:text-muted/70 hover:border-line-strong focus:border-pine focus:outline-none focus:ring-[3px] focus:ring-pine/10"
            />
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
            >
              <circle cx="7" cy="7" r="4.2" />
              <path d="m10.2 10.2 3 3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface-2/80">
              <th scope="col" className="kicker px-4 py-2.5 font-normal text-[9px]">
                Person
              </th>
              {DIMS.map((dim) => (
                <th key={dim.key} scope="col" className="px-2 py-2.5 text-center font-normal">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                    <span aria-hidden="true" className={cn("h-[5px] w-[5px] rounded-[1px]", dim.bar)} />
                    {dim.label}
                  </span>
                </th>
              ))}
              <th scope="col" className="kicker px-2 py-2.5 text-center font-normal text-[9px]">
                Avg
              </th>
              <th scope="col" className="kicker px-2 py-2.5 text-center font-normal text-[9px]">
                vs prev
              </th>
              <th scope="col" className="kicker px-4 py-2.5 text-right font-normal text-[9px]">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row.id}
                tabIndex={0}
                onClick={() => router.push(row.href)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    router.push(row.href);
                  }
                }}
                className="group cursor-pointer border-b border-line/60 transition-colors last:border-0 hover:bg-[#f8f5ec] focus-visible:bg-[#f8f5ec] focus-visible:outline-none"
              >
                <td className="px-4 py-[10px]">
                  <div className="flex items-center gap-3">
                    <Avatar name={row.name} id={row.id} size={30} />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="truncate text-[12.5px] font-medium text-ink">{row.name}</span>
                        <span className="hidden truncate text-[10.5px] text-muted md:inline">{row.department}</span>
                      </div>
                      <div className="truncate text-[10.5px] leading-tight text-muted/90">{row.title}</div>
                    </div>
                  </div>
                </td>
                <td className="px-2 py-[10px]">
                  <ScoreCell value={row.output} />
                </td>
                <td className="px-2 py-[10px]">
                  <ScoreCell value={row.attendance} />
                </td>
                <td className="px-2 py-[10px]">
                  <ScoreCell value={row.teamwork} />
                </td>
                <td className="px-2 py-[10px] text-center">
                  {row.average !== null ? (
                    <span className="num text-[13px] font-medium text-ink">{row.average.toFixed(1)}</span>
                  ) : (
                    <span className="num text-[11.5px] text-muted/50">—</span>
                  )}
                </td>
                <td className="px-2 py-[10px] text-center">
                  <Delta value={row.delta} />
                </td>
                <td className="px-4 py-[10px] text-right">
                  {row.filed ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#3c6b57]">
                      <span aria-hidden="true" className="h-[4px] w-[4px] rounded-full bg-pine" />
                      Filed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-amber">
                      Review
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-[12px] text-muted">
                  Nobody matches that.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
