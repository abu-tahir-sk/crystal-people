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

function ScoreCell({ value }: { value: number | null }) {
  if (value === null) return <span className="num text-[11.5px] text-muted/60">—</span>;
  return (
    <span className={cn("num text-[12.5px]", value <= 2 ? "text-rust" : value >= 4 ? "text-pine" : "text-ink-soft")}>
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
          <div className="flex items-center gap-0.5 rounded-[5px] border border-line bg-[#f5f1e7] p-0.5">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
                className={cn(
                  "rounded-[4px] px-2.5 py-1 text-[11.5px] transition-colors",
                  filter === item.key
                    ? "bg-surface font-medium text-ink shadow-[0_1px_0_rgba(0,0,0,0.04)]"
                    : "text-muted hover:text-ink",
                )}
              >
                {item.label}
                {item.key === "pending" && pendingCount > 0 && (
                  <span className="num ml-1.5 text-[10px] text-amber">{pendingCount}</span>
                )}
              </button>
            ))}
          </div>

          <div className="relative ml-auto w-full sm:w-[190px]">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a person…"
              aria-label="Search the roster"
              className="h-8 w-full rounded-[5px] border border-line bg-surface pl-7 pr-2 text-[12px] text-ink placeholder:text-muted/70 focus:border-pine-line focus:outline-none"
            />
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="#8b8578"
              strokeWidth="1.4"
              className="absolute left-2.5 top-1/2 -translate-y-1/2"
            >
              <circle cx="7" cy="7" r="4.2" />
              <path d="m10.2 10.2 3 3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-[#f7f4ec]">
              <th scope="col" className="kicker px-4 py-2 font-normal text-[9px]">
                Person
              </th>
              <th scope="col" className="kicker px-2 py-2 text-center font-normal text-[9px]">
                Output
              </th>
              <th scope="col" className="kicker px-2 py-2 text-center font-normal text-[9px]">
                Attend.
              </th>
              <th scope="col" className="kicker px-2 py-2 text-center font-normal text-[9px]">
                Team
              </th>
              <th scope="col" className="kicker px-2 py-2 text-center font-normal text-[9px]">
                Avg
              </th>
              <th scope="col" className="kicker px-2 py-2 text-center font-normal text-[9px]">
                vs prev
              </th>
              <th scope="col" className="kicker px-4 py-2 text-right font-normal text-[9px]">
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
                className="group cursor-pointer border-b border-line/70 transition-colors last:border-0 hover:bg-[#f7f3e9] focus-visible:bg-[#f7f3e9] focus-visible:outline-none"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={row.name} id={row.id} size={28} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[12.5px] font-medium text-ink">{row.name}</span>
                        <span className="hidden text-[10.5px] text-muted md:inline">· {row.department}</span>
                      </div>
                      <div className="truncate text-[10.5px] leading-tight text-muted">{row.title}</div>
                    </div>
                  </div>
                </td>
                <td className="px-2 py-2.5 text-center">
                  <ScoreCell value={row.output} />
                </td>
                <td className="px-2 py-2.5 text-center">
                  <ScoreCell value={row.attendance} />
                </td>
                <td className="px-2 py-2.5 text-center">
                  <ScoreCell value={row.teamwork} />
                </td>
                <td className="px-2 py-2.5 text-center">
                  {row.average !== null ? (
                    <span className="num text-[12.5px] font-medium text-ink">{row.average.toFixed(1)}</span>
                  ) : (
                    <span className="num text-[11.5px] text-muted/60">—</span>
                  )}
                </td>
                <td className="px-2 py-2.5 text-center">
                  <Delta value={row.delta} />
                </td>
                <td className="px-4 py-2.5 text-right">
                  {row.filed ? (
                    <span className="chip chip-pine">Filed</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-amber">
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
                <td colSpan={7} className="px-4 py-10 text-center text-[12px] text-muted">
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
