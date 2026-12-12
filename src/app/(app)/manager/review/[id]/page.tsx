import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { ReviewComposer } from "@/components/ReviewComposer";
import { requireManager } from "@/lib/session";
import { getEmployee, getReviewsFor } from "@/lib/store";
import { currentPeriod, periodLabel, shortDate } from "@/lib/dates";
import { reviewAverage } from "@/lib/rubric";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  const { id } = await params;

  const employee = await getEmployee(id);
  if (!employee) notFound();

  const history = await getReviewsFor(id);
  const period = currentPeriod();
  const existing = history.find((review) => review.period === period) ?? null;
  const previous = history.find((review) => review.period !== period) ?? null;

  return (
    <>
      <Link
        href="/manager"
        className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-ink"
      >
        <span aria-hidden="true" className="font-mono">
          ←
        </span>
        Review cycle
      </Link>

      <header className="mb-6 mt-3 flex flex-wrap items-start justify-between gap-5 border-b border-line pb-6">
        <div className="flex min-w-0 items-start gap-3.5">
          <Avatar name={employee.name} id={employee.id} size={46} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="font-serif text-[28px] leading-none tracking-[-0.01em] text-ink">{employee.name}</h1>
              <span className="chip">{periodLabel(period)}</span>
              {existing && <span className="chip chip-pine">Filed</span>}
            </div>
            <p className="mt-2 text-[12px] text-muted">
              {employee.title} <span className="text-line-strong">·</span> {employee.department}{" "}
              <span className="text-line-strong">·</span> with Crystal since {shortDate(employee.joinedAt)}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              {previous ? (
                <span>
                  Last cycle {reviewAverage(previous).toFixed(1)} · {periodLabel(previous.period, "short")}
                </span>
              ) : (
                <span>First review</span>
              )}
              <span>{history.length} cycles on record</span>
              <span>{existing ? `Edited ${shortDate(existing.createdAt)}` : "Not yet filed"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/manager/people/${employee.id}`} className="btn btn-ghost">
            Full history
          </Link>
        </div>
      </header>

      <ReviewComposer employee={employee} period={period} existing={existing} history={history} />
    </>
  );
}
