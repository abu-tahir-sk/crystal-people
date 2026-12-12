import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { DIMENSIONS, SCORE_WORDS } from "@/lib/rubric";

export const metadata = { title: "Scoring guide — Crystal People" };

export default function GuidePage() {
  return (
    <>
      <PageHeader
        kicker="Reference / Scoring guide"
        title="How scoring works"
        description="One cycle a month, three dimensions, one written comment. The scale is deliberately narrow: it is easier to hold a standard of five points than a standard of ten."
      />

      <div className="grid items-start gap-8 wide:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <section className="mb-8">
            <h2 className="font-serif text-[22px] leading-tight text-ink">The three dimensions</h2>
            <p className="mt-2 max-w-[62ch] text-[12.5px] leading-relaxed text-muted">
              Each is scored independently. A person can be excellent on output and unreliable on attendance; the
              review is supposed to show that, not average it away.
            </p>

            <div className="mt-5 space-y-4">
              {DIMENSIONS.map((dimension) => (
                <section key={dimension.key} className="card overflow-hidden">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line bg-[#f7f4ec] px-4 py-2.5">
                    <h3 className="text-[12.5px] font-medium text-ink">{dimension.label}</h3>
                    <span className="text-[10.5px] text-muted">{dimension.hint}</span>
                  </div>
                  <ol className="divide-y divide-line/70">
                    {[5, 4, 3, 2, 1].map((score) => (
                      <li key={score} className="grid grid-cols-[24px_92px_minmax(0,1fr)] items-baseline gap-3 px-4 py-2">
                        <span className="num text-[11px] text-muted">{score}</span>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-soft">
                          {SCORE_WORDS[score - 1]}
                        </span>
                        <span className="text-[11.5px] leading-snug text-ink-soft/85">{dimension.rubric[score]}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <h2 className="font-serif text-[22px] leading-tight text-ink">The cycle</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "One review a month",
                  body: "Reviews are filed for a calendar month. Re-filing the same month replaces the entry rather than adding a second one, so there is exactly one row per person per month.",
                },
                {
                  title: "Visible immediately",
                  body: "An employee sees the scores and the comment as soon as it is filed. There is no separate release step, which keeps the conversation close to the work.",
                },
                {
                  title: "One comment, not a form",
                  body: "The comment is the review. It should name the work, state one gap plainly and end on a target that can be reached by the next cycle.",
                },
                {
                  title: "Averages are a summary, not a verdict",
                  body: "The three scores are averaged for quick scanning. Decisions are made from the individual dimensions and the comment, not from the average alone.",
                },
              ].map((item) => (
                <div key={item.title} className="card px-4 py-3.5">
                  <h3 className="text-[12px] font-medium text-ink">{item.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-[1.6] text-muted">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-serif text-[22px] leading-tight text-ink">What the assistant does</h2>
            <p className="mt-2 max-w-[62ch] text-[12.5px] leading-relaxed text-muted">
              Four narrow jobs, each with a rule that keeps it inside the data:
            </p>
            <ul className="mt-3 divide-y divide-line/70 rounded-[7px] border border-line bg-surface">
              {[
                {
                  title: "Drafts a comment from the scores",
                  body: "It receives the scores, the previous comments and any rough note from the manager. It must name a strength at 4 or 5 and name a gap at 1 or 2. It never overwrites text without the manager choosing to use it.",
                },
                {
                  title: "Audits the comment against the scores",
                  body: "A separate call checks whether the wording contradicts the numbers. It returns one of three verdicts and quotes the phrase that caused the concern. It does not rewrite style.",
                },
                {
                  title: "Summarises three months for the employee",
                  body: "Given the last three reviews, it produces a short read and two or three actions for the next thirty days. It is instructed not to call flat scores excellent.",
                },
                {
                  title: "Answers questions about the cycle",
                  body: "Counts and averages are computed in the route handler, not by the model. The model receives a snapshot and must answer from it or say what is missing.",
                },
              ].map((item) => (
                <li key={item.title} className="px-4 py-3">
                  <h3 className="text-[12px] font-medium text-ink">{item.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-soft/85">{item.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
              The assistant never assigns a score, never sees another company&apos;s data, and never has write access to
              the review table. If no API key is configured, every feature falls back to a deterministic rules engine so
              the prototype stays usable.
            </p>
          </section>
        </div>

        <aside className="space-y-4 wide:sticky wide:top-6">
          <section className="card">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-medium text-ink">At a glance</h2>
            </div>
            <dl className="divide-y divide-line/70">
              {[
                ["Scale", "1 to 5, whole numbers"],
                ["Dimensions", "3, weighted equally"],
                ["Cadence", "Monthly"],
                ["Rows per review", "One"],
                ["Visible to employee", "On filing"],
              ].map(([term, value]) => (
                <div key={term} className="flex items-baseline justify-between gap-3 px-4 py-2">
                  <dt className="text-[11px] text-muted">{term}</dt>
                  <dd className="text-right text-[11.5px] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card px-4 py-3.5">
            <div className="kicker mb-2 text-[9px]">Note</div>
            <p className="text-[11.5px] leading-relaxed text-muted">
              This is a prototype built for a hiring assignment. Accounts are hardcoded; there is no password reset, no
              notification email and no audit trail beyond the timestamps.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-ink-soft underline decoration-line-strong underline-offset-2 hover:text-ink"
            >
              Back to the workspace
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}
