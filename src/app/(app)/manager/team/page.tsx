import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { RosterTable, type RosterRow } from "@/components/RosterTable";
import { Progress } from "@/components/ui";
import { requireManager } from "@/lib/session";
import { getTeam } from "@/lib/store";
import { currentPeriod, periodLabel } from "@/lib/dates";
import { round1 } from "@/lib/rubric";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  await requireManager();
  const period = currentPeriod();
  const { cycles, employees } = await getTeam(period);

  const departments = [...new Set(employees.map((e) => e.department))].sort().map((name) => {
    const people = cycles.filter((c) => c.employee.department === name);
    const filed = people.filter((c) => c.review);
    const averages = filed.map((c) => c.average ?? 0);
    return {
      name,
      headcount: people.length,
      filed: filed.length,
      average: averages.length ? round1(averages.reduce((a, b) => a + b, 0) / averages.length) : null,
      low: averages.length ? Math.min(...averages) : null,
      high: averages.length ? Math.max(...averages) : null,
    };
  });

  const rows: RosterRow[] = [...cycles]
    .sort((a, b) => {
      if (a.average === null && b.average === null) return a.employee.name.localeCompare(b.employee.name);
      if (a.average === null) return 1;
      if (b.average === null) return -1;
      return b.average - a.average;
    })
    .map((cycle) => ({
      id: cycle.employee.id,
      name: cycle.employee.name,
      title: cycle.employee.title,
      department: cycle.employee.department,
      href: `/manager/people/${cycle.employee.id}`,
      output: cycle.review?.output ?? null,
      attendance: cycle.review?.attendance ?? null,
      teamwork: cycle.review?.teamwork ?? null,
      average: cycle.average,
      delta: cycle.delta,
      filed: Boolean(cycle.review),
    }));

  return (
    <>
      <PageHeader
        kicker={`Workspace / Team / ${periodLabel(period)}`}
        title="Team directory"
        description="Everyone in the cycle, their current scores and where the department averages sit. Sorted by score, open a row for the full history."
        actions={
          <Link href="/manager" className="btn btn-ghost">
            Back to overview
          </Link>
        }
      />

      <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 wide:grid-cols-5">
        {departments.map((dept) => (
          <div key={dept.name} className="card px-3.5 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[11.5px] font-medium text-ink">{dept.name}</span>
              <span className="num text-[9.5px] text-muted">{dept.headcount}</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="num text-[20px] leading-none text-ink">
                {dept.average !== null ? dept.average.toFixed(1) : "—"}
              </span>
              <span className="num text-[9px] text-muted">/ 5</span>
            </div>
            <div className="mt-2">
              <Progress value={dept.average !== null ? (dept.average / 5) * 100 : 0} />
            </div>
            <div className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
              {dept.filed}/{dept.headcount} filed
              {dept.low !== null && dept.high !== null && ` · ${dept.low.toFixed(1)}–${dept.high.toFixed(1)}`}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 className="text-[13px] font-medium text-ink">Everyone</h2>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Sorted by average</span>
      </div>
      <RosterTable rows={rows} showFilters />
    </>
  );
}
