import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Timeline } from "@/components/Timeline";
import { TrendChart } from "@/components/Charts";
import { SummaryCard } from "@/components/SummaryCard";
import { Stat } from "@/components/ui";
import { requireManager } from "@/lib/session";
import { getEmployee, getReviewsFor } from "@/lib/store";
import { currentPeriod, lastPeriods, periodLabel, shortDate } from "@/lib/dates";
import { dimensionExtremes, trendPoints, windowDelta } from "@/lib/insights";
import { reviewAverage } from "@/lib/rubric";

export const dynamic = "force-dynamic";

const DIM_LABEL = { output: "Output", attendance: "Attendance", teamwork: "Teamwork" } as const;

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ filed?: string }>;
}) {
  await requireManager();
  const { id } = await params;
  const query = await searchParams;

  const employee = await getEmployee(id);
  if (!employee) notFound();

  const period = currentPeriod();
  const history = await getReviewsFor(employee.id);
  const current = history.find((review) => review.period === period) ?? null;
  const latest = history[0] ?? null;
  const movement = windowDelta(history, 3);
  const extremes = dimensionExtremes(history);
  const firstPeriod = history.length ? history[history.length - 1].period : period;
  const periods = lastPeriods(6).filter((p) => p >= employee.joinedAt.slice(0, 7) && p >= firstPeriod);

  return (
    <>
      <Link
        href="/manager/team"
        className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-ink"
      >
        <span aria-hidden="true" className="font-mono">
          ←
        </span>
        Team
      </Link>

      {query.filed === "1" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[7px] border border-pine-line bg-pine-soft px-4 py-2.5">
          <span className="chip chip-pine">Filed</span>
          <p className="text-[12px] text-ink">
            {periodLabel(period)} review saved and now visible to {employee.name.split(" ")[0]}.
          </p>
          <Link href="/manager" className="ml-auto text-[11px] text-pine underline decoration-pine-line underline-offset-2">
            Back to the cycle
          </Link>
        </div>
      )}

      <header className="mb-6 mt-3 flex flex-wrap items-start justify-between gap-5 border-b border-line pb-6">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar name={employee.name} id={employee.id} size={52} />
          <div className="min-w-0">
            <h1 className="font-serif text-[30px] leading-none tracking-[-0.01em] text-ink">{employee.name}</h1>
            <p className="mt-2 text-[12px] text-muted">
              {employee.title} <span className="text-line-strong">·</span> {employee.department}{" "}
              <span className="text-line-strong">·</span> joined {shortDate(employee.joinedAt)}
            </p>
            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              {employee.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/manager/review/${employee.id}`} className="btn btn-primary">
            {current ? "Edit this cycle" : "Score this cycle"}
          </Link>
        </div>
      </header>

      <div className="card mb-6 overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-line wide:grid-cols-4">
          <div className="bg-surface">
            <Stat
              label="Latest score"
              value={latest ? reviewAverage(latest).toFixed(1) : "—"}
              suffix={latest ? "/ 5" : undefined}
              sub={latest ? `${periodLabel(latest.period, "short")} · ${latest.output}/${latest.attendance}/${latest.teamwork}` : "No reviews filed"}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Three-cycle change"
              value={movement === null ? "—" : `${movement > 0 ? "+" : ""}${movement.toFixed(1)}`}
              tone={movement === null ? "default" : movement >= 0 ? "pine" : "rust"}
              sub={
                movement === null
                  ? "Needs two reviews"
                  : movement > 0.04
                    ? "Higher than three cycles ago"
                    : movement < -0.04
                      ? "Lower than three cycles ago"
                      : "Level with three cycles ago"
              }
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Strength"
              value={extremes.strongest ? DIM_LABEL[extremes.strongest.key] : "—"}
              sub={extremes.strongest ? `${extremes.strongest.value.toFixed(1)} over three cycles` : "Not enough data"}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Needs attention"
              value={extremes.weakest ? DIM_LABEL[extremes.weakest.key] : "—"}
              tone={extremes.weakest && extremes.weakest.value < 3.2 ? "amber" : "default"}
              sub={extremes.weakest ? `${extremes.weakest.value.toFixed(1)} over three cycles` : "Not enough data"}
            />
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 wide:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          {history.length > 1 && (
            <section className="card">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <h2 className="text-[13px] font-medium text-ink">Three dimensions, cycle by cycle</h2>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  {periodLabel(history[history.length - 1].period, "short")}–{periodLabel(history[0].period, "short")}
                </span>
              </div>
              <div className="px-4 py-4 sm:px-5">
                <TrendChart points={trendPoints(history, 5)} />
              </div>
            </section>
          )}
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h2 className="text-[13px] font-medium text-ink">Review history</h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                {history.length} {history.length === 1 ? "entry" : "entries"}
              </span>
            </div>
            <div className="px-5 py-5">
              <Timeline reviews={history} periods={periods} />
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          {history.length > 0 && <SummaryCard employeeId={employee.id} periods={Math.min(history.length, 3)} />}

          <section className="card px-4 py-3.5">
            <div className="kicker mb-2 text-[9px]">Manager note</div>
            <p className="text-[11.5px] leading-relaxed text-muted">
              Score the work, not the person. If the comment contradicts the numbers, the employee will believe the
              numbers.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
