import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { RosterTable, type RosterRow } from "@/components/RosterTable";
import { AskBox } from "@/components/AskBox";
import { Stat, Progress } from "@/components/ui";
import { currentPeriod, periodLabel, shortDate } from "@/lib/dates";
import { getTeam } from "@/lib/store";
import { reviewAverage, round1 } from "@/lib/rubric";

export const dynamic = "force-dynamic";

function daysLeftInMonth(): number {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return Math.max(0, end.getUTCDate() - now.getUTCDate());
}

export default async function ManagerOverview() {
  const period = currentPeriod();
  const { cycles, employees } = await getTeam(period);

  const filed = cycles.filter((c) => c.review);
  const pending = cycles.filter((c) => !c.review);
  const currentAvg = filed.length
    ? round1(filed.reduce((sum, c) => sum + (c.average ?? 0), 0) / filed.length)
    : null;
  const withPrevious = filed.filter((c) => c.previousAverage !== null);
  const previousAvg = withPrevious.length
    ? round1(withPrevious.reduce((sum, c) => sum + (c.previousAverage ?? 0), 0) / withPrevious.length)
    : null;
  const avgDelta = currentAvg !== null && previousAvg !== null ? round1(currentAvg - previousAvg) : null;

  const below = filed.filter((c) => (c.average ?? 5) < 3);
  const drops = filed
    .filter((c) => c.delta !== null && c.delta < 0)
    .sort((a, b) => (a.delta ?? 0) - (b.delta ?? 0));

  const pendingByDept = new Map<string, number>();
  pending.forEach((c) => pendingByDept.set(c.employee.department, (pendingByDept.get(c.employee.department) ?? 0) + 1));
  const busiestDept = [...pendingByDept.entries()].sort((a, b) => b[1] - a[1])[0];

  const deptAverages = new Map<string, number[]>();
  filed.forEach((c) => {
    const list = deptAverages.get(c.employee.department) ?? [];
    list.push(c.average ?? 0);
    deptAverages.set(c.employee.department, list);
  });
  const spread = [...deptAverages.entries()]
    .filter(([, values]) => values.length >= 2)
    .map(([name, values]) => ({ name, min: Math.min(...values), max: Math.max(...values) }))
    .sort((a, b) => b.max - b.min - (a.max - a.min))[0];

  const nextUp = [...pending].sort(
    (a, b) => (a.previousAverage ?? 5) - (b.previousAverage ?? 5) || a.employee.name.localeCompare(b.employee.name),
  )[0];

  const rows: RosterRow[] = cycles.map((cycle) => ({
    id: cycle.employee.id,
    name: cycle.employee.name,
    title: cycle.employee.title,
    department: cycle.employee.department,
    href: `/manager/review/${cycle.employee.id}`,
    output: cycle.review?.output ?? null,
    attendance: cycle.review?.attendance ?? null,
    teamwork: cycle.review?.teamwork ?? null,
    average: cycle.average,
    delta: cycle.delta,
    filed: Boolean(cycle.review),
  }));

  const lastFiled = filed
    .map((c) => c.review!.createdAt)
    .sort()
    .at(-1);

  const signals: { index: string; text: React.ReactNode }[] = [];
  if (below.length) {
    signals.push({
      index: "01",
      text: (
        <>
          <strong className="font-medium text-ink">{below.map((c) => c.employee.name.split(" ")[0]).join(" and ")}</strong>{" "}
          sit below the 3.0 line this cycle.
        </>
      ),
    });
  }
  if (drops.length) {
    const worst = drops[0];
    signals.push({
      index: String(signals.length + 1).padStart(2, "0"),
      text: (
        <>
          <strong className="font-medium text-ink">{worst.employee.name}</strong> is down{" "}
          {Math.abs(worst.delta ?? 0).toFixed(1)} to {(worst.average ?? 0).toFixed(1)}, the steepest fall in the cycle.
        </>
      ),
    });
  }
  if (spread) {
    signals.push({
      index: String(signals.length + 1).padStart(2, "0"),
      text: (
        <>
          <strong className="font-medium text-ink">{spread.name}</strong> has the widest range, {spread.min.toFixed(1)} to{" "}
          {spread.max.toFixed(1)}.
        </>
      ),
    });
  }
  if (busiestDept) {
    signals.push({
      index: String(signals.length + 1).padStart(2, "0"),
      text: (
        <>
          <strong className="font-medium text-ink">{busiestDept[0]}</strong> carries the most open reviews this cycle
          ({busiestDept[1]}).
        </>
      ),
    });
  }

  return (
    <>
      <PageHeader
        kicker={`Workspace / ${periodLabel(period, "long")}`}
        title={`${periodLabel(period).split(" ")[0]} cycle`}
        description={
          <>
            {filed.length} of {employees.length} check-ins filed.
            {pending.length > 0
              ? ` ${pending.length} still open, and the cycle closes at the end of the month.`
              : " Every review is in for this cycle."}
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-muted">
            <span>Closes in {daysLeftInMonth()} days</span>
            {lastFiled && (
              <>
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
                <span>Last filed {shortDate(lastFiled)}</span>
              </>
            )}
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <span>{employees.length} people · 3 dimensions</span>
          </div>
        }
        actions={
          <>
            <Link href="/manager/reviews" className="btn btn-ghost">
              Review cycle
            </Link>
            {nextUp && (
              <Link href={`/manager/review/${nextUp.employee.id}`} className="btn btn-primary">
                Continue with {nextUp.employee.name.split(" ")[0]}
                <span aria-hidden="true" className="font-mono text-[11px]">
                  →
                </span>
              </Link>
            )}
          </>
        }
      />

      <div className="card mb-7 overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-line wide:grid-cols-4">
          <div className="bg-surface">
            <Stat
              label="Reviews filed"
              value={filed.length}
              suffix={`/ ${employees.length}`}
              sub={<Progress value={(filed.length / Math.max(employees.length, 1)) * 100} />}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Team average"
              value={currentAvg !== null ? currentAvg.toFixed(1) : "—"}
              suffix="/ 5"
              sub={
                avgDelta === null ? (
                  "No earlier cycle to compare"
                ) : (
                  <span className={avgDelta >= 0 ? "text-pine" : "text-rust"}>
                    {avgDelta >= 0 ? "↑" : "↓"} {Math.abs(avgDelta).toFixed(1)} against the previous cycle
                  </span>
                )
              }
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Below standard"
              value={below.length}
              suffix={below.length === 1 ? "person" : "people"}
              tone={below.length ? "rust" : "default"}
              sub={below.length ? below.map((c) => c.employee.name).join(", ") : "Nobody under 3.0"}
            />
          </div>
          <div className="bg-surface">
            <Stat
              label="Still open"
              value={pending.length}
              suffix={pending.length === 1 ? "review" : "reviews"}
              tone={pending.length ? "amber" : "pine"}
              sub={busiestDept ? `${busiestDept[0]} has ${busiestDept[1]} outstanding` : "Nothing outstanding"}
            />
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="text-[13px] font-medium text-ink">Team roster</h2>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Open a row to score</span>
        </div>
        <RosterTable rows={rows} />
        <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
          Scores are 1–5 per dimension and are visible to the employee as soon as they are filed. Editing a filed review
          replaces the previous entry rather than adding a second one.
        </p>
      </div>

      <div className="mt-6 grid items-start gap-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AskBox
          people={employees.map((e) => ({ id: e.id, name: e.name, title: e.title }))}
          period={period}
          suggestions={[
            "Who hasn't been reviewed this month?",
            "Who is at risk this cycle?",
            "Which team is strongest?",
          ]}
        />

        {signals.length > 0 && (
          <section className="card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-medium text-ink">What the numbers say</h2>
              <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">Computed</span>
            </div>
            <ol className="divide-y divide-line/70">
              {signals.slice(0, 3).map((signal) => (
                <li key={signal.index} className="flex gap-3 px-4 py-3">
                  <span className="num pt-0.5 text-[10px] text-muted/70">{signal.index}</span>
                  <p className="text-[11.5px] leading-[1.65] text-ink-soft">{signal.text}</p>
                </li>
              ))}
            </ol>
            <div className="border-t border-line px-4 py-2.5">
              <Link
                href="/manager/team"
                className="inline-flex items-center gap-1.5 text-[11px] text-ink-soft transition-colors hover:text-ink"
              >
                Compare the whole team
                <span aria-hidden="true" className="font-mono text-[10px]">
                  →
                </span>
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
