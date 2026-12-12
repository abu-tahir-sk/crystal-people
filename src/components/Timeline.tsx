import { periodLabel } from "@/lib/dates";
import { shortDate } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { ScoreBar } from "./Charts";
import type { Review } from "@/lib/types";
import { reviewAverage } from "@/lib/rubric";

const DIM_ROWS = [
  { key: "output", label: "Output" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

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
          <li key={period} className="grid grid-cols-[52px_18px_minmax(0,1fr)] gap-3 sm:gap-4">
            <div className="pt-[3px] text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                {periodLabel(period, "short").split(" ")[0]}
              </div>
              <div className="num text-[9px] text-muted/70">{period.slice(0, 4)}</div>
            </div>

            <div className="relative flex justify-center">
              {!last && <span aria-hidden="true" className="absolute inset-y-0 top-3 w-px bg-line" />}
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-[7px] h-[6px] w-[6px] rotate-45 border",
                  review ? "border-pine bg-pine/85" : "border-line-strong bg-surface",
                )}
              />
            </div>

            <div className={cn("min-w-0", last ? "pb-1" : "pb-7")}>
              {!review ? (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="text-[12px] text-muted">No review filed</span>
                  <span className="chip">Open</span>
                </div>
              ) : (
                <article>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="num text-[19px] leading-none text-ink">{average?.toFixed(1)}</span>
                    <span className="num text-[9px] text-muted">/ 5</span>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {DIM_ROWS.map((dim) => (
                        <span key={dim.key} className="inline-flex items-center gap-1.5">
                          <span className="text-[10.5px] text-muted">{dim.label}</span>
                          <ScoreBar score={review[dim.key]} />
                          <span className="num text-[10.5px] text-ink-soft">{review[dim.key]}</span>
                        </span>
                      ))}
                    </div>
                    <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.08em] text-muted/80">
                      {shortDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2.5 border-l border-line pl-3 font-serif text-[15px] leading-[1.6] text-ink-soft">
                    {review.comment}
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-[10px] text-muted/80">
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
