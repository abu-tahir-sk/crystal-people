import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/Avatar";
import { Progress } from "@/components/ui";
import { requireManager } from "@/lib/session";
import { getTeam } from "@/lib/store";
import { currentPeriod, periodLabel, shortDate } from "@/lib/dates";
import { reviewAverage } from "@/lib/rubric";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  await requireManager();
  const period = currentPeriod();
  const { cycles } = await getTeam(period);

  const filed = cycles.filter((c) => c.review).sort((a, b) => b.review!.createdAt.localeCompare(a.review!.createdAt));
  const pending = cycles
    .filter((c) => !c.review)
    .sort((a, b) => (a.previousAverage ?? 5) - (b.previousAverage ?? 5) || a.employee.name.localeCompare(b.employee.name));

  return (
    <>
      <PageHeader
        kicker={`Workspace / Review cycle / ${periodLabel(period)}`}
        title="This cycle's work"
        description="Filed reviews on one side, open ones on the other. The open list is ordered by last known score, lowest first, so the people who need a conversation come first."
        actions={
          <Link href="/manager" className="btn btn-ghost">
            Overview
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-[7px] border border-line bg-surface px-4 py-3">
        <div className="flex items-baseline gap-2">
          <span className="num text-[18px] text-ink">{filed.length}</span>
          <span className="text-[11.5px] text-muted">of {cycles.length} filed</span>
        </div>
        <div className="min-w-[120px] flex-1">
          <Progress value={(filed.length / Math.max(cycles.length, 1)) * 100} />
        </div>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted">
          {pending.length} remaining this cycle
        </span>
      </div>

      <div className="grid items-start gap-6 wide:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-medium text-ink">Filed</h2>
            <span className="chip chip-pine">{filed.length}</span>
          </div>
          {filed.length === 0 ? (
            <p className="px-4 py-8 text-[12px] text-muted">Nothing filed yet this cycle.</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {filed.map((cycle) => {
                const review = cycle.review!;
                return (
                  <li key={cycle.employee.id} className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <Avatar name={cycle.employee.name} id={cycle.employee.id} size={30} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <Link
                            href={`/manager/people/${cycle.employee.id}`}
                            className="text-[12.5px] font-medium text-ink hover:underline hover:decoration-line-strong hover:underline-offset-2"
                          >
                            {cycle.employee.name}
                          </Link>
                          <span className="text-[10.5px] text-muted">
                            {review.output}/{review.attendance}/{review.teamwork}
                          </span>
                          <span className="num ml-auto text-[11px] text-muted">
                            {reviewAverage(review).toFixed(1)}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-[1.55] text-ink-soft/85">{review.comment}</p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-muted/80">
                            {shortDate(review.createdAt)}
                          </span>
                          <Link
                            href={`/manager/review/${cycle.employee.id}`}
                            className="text-[10.5px] text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
                          >
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-medium text-ink">Open</h2>
            <span className="chip chip-amber">{pending.length}</span>
          </div>
          {pending.length === 0 ? (
            <p className="px-4 py-8 text-[12px] text-muted">Every review is filed for this cycle.</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {pending.map((cycle) => (
                <li key={cycle.employee.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={cycle.employee.name} id={cycle.employee.id} size={28} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-medium text-ink">{cycle.employee.name}</div>
                    <div className="truncate text-[10.5px] text-muted">
                      {cycle.employee.department} · last {cycle.previousAverage !== null ? cycle.previousAverage.toFixed(1) : "—"}
                    </div>
                  </div>
                  <Link href={`/manager/review/${cycle.employee.id}`} className="btn btn-ghost h-7 px-2.5 text-[11px]">
                    Score
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-line px-4 py-2.5">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Reviews close at the end of the month. Late entries are allowed and are dated when filed.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
