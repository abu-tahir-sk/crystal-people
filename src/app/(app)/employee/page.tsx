import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Timeline } from "@/components/Timeline";
import { TrendChart } from "@/components/Charts";
import { SummaryCard } from "@/components/SummaryCard";
import { Stat } from "@/components/ui";
import { requireEmployee } from "@/lib/session";
import { getEmployee, getReviewsFor } from "@/lib/store";
import { currentPeriod, lastPeriods, periodLabel, shortDate } from "@/lib/dates";
import { dimensionExtremes, trendPoints, windowDelta } from "@/lib/insights";
import { reviewAverage } from "@/lib/rubric";

export const dynamic = "force-dynamic";

const DIM_LABEL = { output: "Output quality", attendance: "Attendance", teamwork: "Teamwork" } as const;

export default async function EmployeePage() {
  const session = await requireEmployee();
  const employee = await getEmployee(session.employeeId);
  if (!employee) return null;

  const period = currentPeriod();
  const history = await getReviewsFor(employee.id);
  const latest = history[0] ?? null;
  const current = history.find((review) => review.period === period) ?? null;
  const movement = windowDelta(history, 3);
  const extremes = dimensionExtremes(history);

  const firstPeriod = history.length ? history[history.length - 1].period : period;
  const periods = lastPeriods(6).filter((p) => p >= employee.joinedAt.slice(0, 7) && p >= firstPeriod);
  const firstName = employee.name.split(" ")[0];

  return (
    <>
      <PageHeader
        kicker={`Your record / ${periodLabel(period)}`}
        title={`Hello, ${firstName}.`}
        description={
          <>
            {employee.title} · {employee.department} · with Crystal since {shortDate(employee.joinedAt)}. Your scores and
            your manager&apos;s comments, month by month.
          </>
        }
        actions={
          <Link href="/guide" className="btn btn-ghost">
            How scoring works
          </Link>
        }
      />

      <div className="card mb-6 overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-line wide:grid-cols-4">
          <div className="bg-surface">
            <Stat
              label="Latest score"
              value={latest ? reviewAverage(latest).toFixed(1) : "—"}
              suffix={latest ? "/ 5" : undefined}
              sub={latest ? periodLabel(latest.period, "short") : "No review yet"}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Over three cycles"
              value={movement === null ? "—" : `${movement > 0 ? "+" : ""}${movement.toFixed(1)}`}
              tone={movement === null ? "default" : movement >= 0 ? "pine" : "rust"}
              sub={
                movement === null
                  ? "Needs two reviews"
                  : movement > 0
                    ? "Improving"
                    : movement < 0
                      ? "Slipping, worth a conversation"
                      : "Holding level"
              }
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Consistent strength"
              kind="word"
              value={extremes.strongest ? DIM_LABEL[extremes.strongest.key].split(" ")[0] : "—"}
              sub={extremes.strongest ? `${extremes.strongest.value.toFixed(1)} average over three cycles` : "Not enough data"}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Watch this"
              kind="word"
              value={extremes.weakest ? DIM_LABEL[extremes.weakest.key].split(" ")[0] : "—"}
              tone={extremes.weakest && extremes.weakest.value < 3.2 ? "amber" : "default"}
              sub={extremes.weakest ? `${extremes.weakest.value.toFixed(1)} average over three cycles` : "Not enough data"}
            />
          </div>
        </div>
      </div>

      {!current && (
        <div className="mb-6 flex items-start gap-3 rounded-[7px] border border-amber-line bg-amber-soft/55 px-4 py-3">
          <span aria-hidden="true" className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
          <div>
            <p className="text-[12.5px] font-medium text-ink">
              Your {periodLabel(period)} review has not been filed yet
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-soft/85">
              Scores and the written comment appear on this page the moment your manager submits them. Nothing is
              hidden and nothing is edited afterwards without being re-dated.
            </p>
          </div>
        </div>
      )}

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
                {history.length} {history.length === 1 ? "review" : "reviews"} on record
              </span>
            </div>
            <div className="px-5 py-5">
              <Timeline reviews={history} periods={periods} emptyLabel="Nothing filed yet." />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
              <p className="text-[10.5px] text-muted">
                Each entry shows the three dimension scores and the full comment, as filed.
              </p>
              <Link href="/guide" className="text-[10.5px] text-ink-soft underline decoration-line-strong underline-offset-2">
                What the 1–5 scale means
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          {history.length > 0 && <SummaryCard employeeId={employee.id} periods={Math.min(history.length, 3)} />}

          <section className="card">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-medium text-ink">Reading your review</h2>
            </div>
            <ul className="divide-y divide-line/70">
              <li className="px-4 py-2.5 text-[11.5px] leading-[1.55] text-ink-soft">
                <span className="text-ink">3 means the standard is met.</span> It is a good score, not an average one.
              </li>
              <li className="px-4 py-2.5 text-[11.5px] leading-[1.55] text-ink-soft">
                A comment that reads harsh with a 4 is usually a wording problem. Ask; it can be clarified.
              </li>
              <li className="px-4 py-2.5 text-[11.5px] leading-[1.55] text-ink-soft">
                Scores are monthly, so one bad month is a data point, not a verdict.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
