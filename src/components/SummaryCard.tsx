"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { metaLine, postAi, type AiMetaClient, type SummaryData } from "@/lib/client-ai";

const TRAJECTORY = {
  rising: { label: "Rising", className: "chip chip-pine" },
  steady: { label: "Steady", className: "chip" },
  slipping: { label: "Slipping", className: "chip chip-rust" },
} as const;

export function SummaryCard({ employeeId, periods }: { employeeId: string; periods: number }) {
  const [state, setState] = useState<{ data: SummaryData; meta?: AiMetaClient } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    if (pending) return;
    setPending(true);
    setError(null);
    const response = await postAi<SummaryData>({ intent: "summary", employeeId });
    setPending(false);
    if (!response.ok || !response.data) {
      setError(response.error ?? "Could not read the trend.");
      return;
    }
    setState({ data: response.data, meta: response.meta });
  }

  return (
    <section className="card">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-[12.5px] font-medium text-ink">The last {periods} months, in words</h2>
        {state && <span className={TRAJECTORY[state.data.trajectory].className}>{TRAJECTORY[state.data.trajectory].label}</span>}
      </div>

      <div className="px-4 py-4">
        {!state && !pending && (
          <>
            <p className="text-[12px] leading-[1.65] text-muted">
              A plain-English read of your scores and your manager&apos;s comments, with two or three things worth
              doing next month.
            </p>
            <button type="button" onClick={() => void generate()} className="btn btn-ai mt-3 h-8">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-pine" />
              Read my trend
            </button>
          </>
        )}

        {pending && (
          <div className="flex items-center gap-2 py-2">
            <span className="dot-pulse flex gap-1">
              <span className="h-1 w-1 rounded-full bg-pine" />
              <span className="h-1 w-1 rounded-full bg-pine" />
              <span className="h-1 w-1 rounded-full bg-pine" />
            </span>
            <span className="text-[11px] text-muted">Reading three cycles…</span>
          </div>
        )}

        {state && (
          <div className="animate-rise">
            <h3 className="font-serif text-[19px] leading-[1.2] text-ink">{state.data.headline}</h3>
            <p className="mt-2 text-[12.5px] leading-[1.7] text-ink-soft">{state.data.body}</p>

            {state.data.actions.length > 0 && (
              <div className="mt-3.5 border-t border-line pt-3">
                <div className="kicker mb-2 text-[9px]">Next 30 days</div>
                <ol className="space-y-1.5">
                  {state.data.actions.map((action, index) => (
                    <li key={action} className="flex gap-2.5 text-[12px] leading-[1.55] text-ink-soft">
                      <span className="num shrink-0 text-[10px] text-pine">{String(index + 1).padStart(2, "0")}</span>
                      {action}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/80">
                {metaLine(state.meta)}
              </span>
              <button
                type="button"
                onClick={() => setState(null)}
                className="text-[10.5px] text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
              >
                Hide
              </button>
            </div>
          </div>
        )}

        {error && <p className={cn("text-[11.5px] text-rust")}>{error}</p>}
      </div>
    </section>
  );
}
