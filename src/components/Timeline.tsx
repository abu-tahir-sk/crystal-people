import { periodLabel, shortDate } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { ScoreBar } from "./Charts";
import type { Dimension, Review } from "@/lib/types";
import { reviewAverage } from "@/lib/rubric";

const DIM_ROWS: { key: Dimension; label: string; tone: "graphite" | "amber" | "pine" }[] = [
  { key: "output", label: "Output", tone: "graphite" },
  { key: "attendance", label: "Attendance", tone: "amber" },
  { key: "teamwork", label: "Teamwork", tone: "pine" },
];

export function Timeline({
  reviews,
  periods,
  emptyLabel = "No reviews have been filed yet.",
}: {
  reviews: Review[];
  periods: string[];
  emptyLabel?: string;
}) {
  const byPeriod = new Map(reviews.map((r) => [r.period, r]));
  const rows = periods.map((period) => ({ period, review: byPeriod.get(period) ?? null }));
  const filled = rows.filter((row) => row.review);

  if (filled.length === 0 && rows.length === 0) {
    return <p className="px-1 py-6 text-[12.5px] text-muted">{emptyLabel}</p>;
  }

  return (
    <ol className="relative">
      {rows.map(({ period, review }, index) => {
        const last = index === rows.length - 1;
        const average = review ? reviewAverage(review) : null;
        return (
          <li key={period} className="grid grid-cols-[46px_20px_minmax(0,1fr)] gap-3 sm:grid-cols-[54px_22px_minmax(0,1fr)] sm:gap-4">
            <div className="pt-[5px] text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                {periodLabel(period, "short").split(" ")[0]}
              </div>
              <div className="num text-[9px] leading-tight text-muted/70">{period.slice(0, 4)}</div>
            </div>

            <div className="relative flex justify-center">
              {!last && <span aria-hidden="true" className="absolute inset-y-0 top-4 w-px bg-line" />}
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-[8px] flex h-[9px] w-[9px] items-center justify-center rounded-full border",
                  review ? "border-pine bg-pine" : "border-line-strong bg-surface",
                )}
              >
                {review && <span className="h-[3px] w-[3px] rounded-full bg-[#f3f1e6]" />}
              </span>
            </div>

            <div className={cn("min-w-0", last ? "pb-1" : "pb-8")}>
              {!review ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <span className="text-[12px] text-muted">No review filed</span>
                  <span className="chip chip-amber">Open</span>
                </div>
              ) : (
                <article className="rounded-[8px] border border-transparent px-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                    <span className="num text-[20px] leading-none text-ink">{average?.toFixed(1)}</span>
                    <span className="num text-[9px] text-muted">/ 5</span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {DIM_ROWS.map((dim) => (
                        <span key={dim.key} className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-[5px] w-[5px] rounded-[1px]",
                              dim.tone === "graphite" ? "bg-graphite" : dim.tone === "amber" ? "bg-amber" : "bg-pine",
                            )}
                          />
                          <span className="text-[10.5px] text-muted">{dim.label}</span>
                          <ScoreBar score={review[dim.key]} tone={dim.tone} />
                          <span className="num text-[10.5px] text-ink-soft">{review[dim.key]}</span>
                        </span>
                      ))}
                    </div>
                    <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.08em] text-muted/80">
                      {shortDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="mt-3 border-l-2 border-line pl-3.5 font-serif text-[16px] leading-[1.6] text-ink-soft">
                    {review.comment}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-[10px] text-muted/80">
                    <span>Reviewed by Sabbir Ahmed</span>
                    <span aria-hidden="true">·</span>
                    <span>{periodLabel(period)}</span>
                  </div>
                </article>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
