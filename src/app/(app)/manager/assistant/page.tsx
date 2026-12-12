import { PageHeader } from "@/components/PageHeader";
import { AssistantThread } from "@/components/AssistantThread";
import { requireManager } from "@/lib/session";
import { getTeam } from "@/lib/store";
import { currentPeriod, periodLabel } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  await requireManager();
  const period = currentPeriod();
  const { employees } = await getTeam(period);

  return (
    <>
      <PageHeader
        kicker={`Workspace / Assistant / ${periodLabel(period)}`}
        title="Ask Crystal"
        description="A question box over the review data. Counts and averages are calculated on the server and passed to the model, so it quotes the record rather than estimating."
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-muted">
            <span>20 people in scope</span>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <span>Read-only</span>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
            <span>No scores are ever generated</span>
          </div>
        }
      />

      <div className="grid items-start gap-6 wide:grid-cols-[minmax(0,1fr)_280px]">
        <AssistantThread
          people={employees.map((e) => ({ id: e.id, name: e.name, title: e.title }))}
          period={period}
        />

        <aside className="space-y-4">
          <section className="card">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-medium text-ink">What it can answer</h2>
            </div>
            <ul className="divide-y divide-line/70">
              {[
                "Who is still unreviewed this cycle, by name.",
                "Team and department averages for the cycle.",
                "Who moved up or down against the previous review.",
                "Who sits below the 3.0 line, and why, from the comments.",
              ].map((line) => (
                <li key={line} className="px-4 py-2.5 text-[11.5px] leading-[1.55] text-ink-soft">
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section className="card px-4 py-3.5">
            <div className="kicker mb-2 text-[9px]">How it is wired</div>
            <p className="text-[11.5px] leading-relaxed text-muted">
              The route handler builds a compact snapshot of the cycle (scores, averages, deltas, pending names) and
              sends it with the question. The prompt forbids inventing numbers and requires named sources. Responses
              are cached for fifteen minutes.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
