"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitReview } from "@/app/actions";
import { DIMENSIONS, SCORE_WORDS, scoreLabel } from "@/lib/rubric";
import { cn } from "@/lib/cn";
import { metaLine, postAi, type AiMetaClient, type ConsistencyData, type FeedbackData } from "@/lib/client-ai";
import type { Dimension, Employee, Review } from "@/lib/types";
import { periodLabel } from "@/lib/dates";

type Scores = Record<Dimension, number>;

const VERDICT_STYLE = {
  aligned: {
    box: "border-pine-line bg-pine-soft",
    chip: "chip chip-pine",
    label: "Consistent",
  },
  note: {
    box: "border-amber-line bg-amber-soft",
    chip: "chip chip-amber",
    label: "Worth a look",
  },
  conflict: {
    box: "border-rust-line bg-rust-soft",
    chip: "chip chip-rust",
    label: "Mismatch",
  },
} as const;

function ScoreControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex overflow-hidden rounded-[7px] border border-line-strong bg-surface"
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const next = Math.max(1, Math.min(5, value + (event.key === "ArrowRight" ? 1 : -1)));
        onChange(next);
        refs.current[next - 1]?.focus();
      }}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const selected = value === n;
        return (
          <button
            key={n}
            ref={(node) => {
              refs.current[n - 1] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${label}: ${n}, ${scoreLabel(n)}`}
            tabIndex={selected || (value === 0 && n === 1) ? 0 : -1}
            onClick={() => onChange(n)}
            className={cn(
              "num h-10 w-10 border-r border-line text-[13px] transition-colors last:border-r-0",
              selected
                ? n <= 2
                  ? "bg-rust text-[#f8f3ee]"
                  : n === 3
                    ? "bg-ink text-[#f7f5ef]"
                    : "bg-pine text-[#f4f2e8]"
                : "text-ink-soft hover:bg-surface-2",
            )}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

export function ReviewComposer({
  employee,
  period,
  existing,
  history,
}: {
  employee: Employee;
  period: string;
  existing: Review | null;
  history: Review[];
}) {
  const router = useRouter();
  const [scores, setScores] = useState<Scores>(
    existing
      ? { output: existing.output, attendance: existing.attendance, teamwork: existing.teamwork }
      : { output: 3, attendance: 3, teamwork: 3 },
  );
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [drafting, setDrafting] = useState(false);
  const [suggestion, setSuggestion] = useState<{ data: FeedbackData; meta?: AiMetaClient } | null>(null);
  const [inserted, setInserted] = useState<{ previous: string } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const [auditing, setAuditing] = useState(false);
  const [audit, setAudit] = useState<{ data: ConsistencyData; meta?: AiMetaClient } | null>(null);
  const auditKey = useRef("");

  const average = (scores.output + scores.attendance + scores.teamwork) / 3;
  const commentLength = comment.trim().length;
  const canSave = commentLength >= 20 && commentLength <= 1200;

  const scoreSignature = `${scores.output}${scores.attendance}${scores.teamwork}`;

  useEffect(() => {
    setAudit(null);
  }, [scoreSignature, comment]);

  async function draftFeedback() {
    if (drafting) return;
    setDrafting(true);
    setAiError(null);
    const response = await postAi<FeedbackData>({
      intent: "feedback",
      employeeId: employee.id,
      period,
      scores,
      note: comment.trim() ? comment.trim() : undefined,
    });
    setDrafting(false);
    if (!response.ok || !response.data) {
      setAiError(response.error ?? "The assistant could not draft a comment.");
      return;
    }
    if (!comment.trim()) {
      setInserted({ previous: comment });
      setComment(response.data.comment);
      setSuggestion({ data: response.data, meta: response.meta });
    } else {
      setSuggestion({ data: response.data, meta: response.meta });
    }
  }

  async function checkConsistency() {
    if (auditing || commentLength < 20) return;
    const key = `${scoreSignature}:${comment.trim()}`;
    if (auditKey.current === key && audit) return;
    setAuditing(true);
    const response = await postAi<ConsistencyData>({
      intent: "consistency",
      employeeId: employee.id,
      period,
      scores,
      comment,
    });
    setAuditing(false);
    if (!response.ok || !response.data) return;
    auditKey.current = key;
    setAudit({ data: response.data, meta: response.meta });
  }

  function submit() {
    if (!canSave) return;
    setError(null);
    startSaving(async () => {
      const result = await submitReview({
        employeeId: employee.id,
        period,
        output: scores.output,
        attendance: scores.attendance,
        teamwork: scores.teamwork,
        comment,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/manager/people/${employee.id}?filed=1`);
    });
  }

  const previous = history.find((r) => r.period !== period) ?? null;

  return (
    <div className="grid items-start gap-6 wide:grid-cols-[minmax(0,1fr)_306px]">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-surface-2/60 px-5 py-3">
          <h2 className="section-title">Scores</h2>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Average</span>
            <span className="num text-[14px] font-medium text-ink">{average.toFixed(1)}</span>
            <span className="num text-[10px] text-muted">/ 5</span>
          </div>
        </div>

        {DIMENSIONS.map((dimension) => (
          <div key={dimension.key} className="border-b border-line/70 px-5 py-4 last:border-b-0">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 max-w-[36ch]">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-[6px] w-[6px] rounded-[1px]",
                      dimension.key === "output"
                        ? "bg-graphite"
                        : dimension.key === "attendance"
                          ? "bg-amber"
                          : "bg-pine",
                    )}
                  />
                  <div className="text-[13px] font-medium text-ink">{dimension.label}</div>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-muted">{dimension.hint}</p>
              </div>
              <ScoreControl
                label={dimension.label}
                value={scores[dimension.key]}
                onChange={(next) => setScores((prev) => ({ ...prev, [dimension.key]: next }))}
              />
            </div>
            <div
              className={cn(
                "mt-3 flex items-baseline gap-2.5 rounded-[5px] border-l-2 py-1.5 pl-3 pr-2",
                scores[dimension.key] <= 2
                  ? "border-rust/70 bg-rust-soft/45"
                  : scores[dimension.key] >= 4
                    ? "border-pine/70 bg-pine-soft/50"
                    : "border-line-strong bg-surface-2/70",
              )}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                {SCORE_WORDS[scores[dimension.key] - 1]}
              </span>
              <span className="text-[11.5px] leading-snug text-ink-soft/90">
                {dimension.rubric[scores[dimension.key]]}
              </span>
            </div>
          </div>
        ))}

        <div className="border-t border-line bg-surface-2/60 px-5 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Written comment</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Two or three sentences. Name the work, state one gap, set one target.
              </p>
            </div>
            <span className={cn("num text-[10.5px]", commentLength > 1200 ? "text-rust" : "text-muted")}>
              {commentLength}/1200
            </span>
          </div>
        </div>

        <div className="px-5">
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            onBlur={() => {
              if (commentLength >= 40) void checkConsistency();
            }}
            rows={6}
            maxLength={1300}
            placeholder="What did they actually do this month, and what should change next month?"
            aria-label="Written comment"
            className="field min-h-[148px] resize-y leading-[1.7]"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => void draftFeedback()} disabled={drafting} className="btn btn-ai h-8">
              <span
                aria-hidden="true"
                className={cn("h-1.5 w-1.5 rounded-full bg-pine", drafting && "animate-pulse")}
              />
              {drafting ? "Drafting…" : "Draft with Crystal"}
            </button>

            <button
              type="button"
              onClick={() => void checkConsistency()}
              disabled={auditing || commentLength < 20}
              className="btn btn-ghost h-8"
            >
              {auditing ? "Checking…" : "Check against scores"}
            </button>

            {inserted && (
              <button
                type="button"
                onClick={() => {
                  setComment(inserted.previous);
                  setInserted(null);
                  setSuggestion(null);
                }}
                className="text-[11px] text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
              >
                Undo draft
              </button>
            )}
          </div>

          {aiError && <p className="mt-2 text-[11.5px] leading-snug text-rust">{aiError}</p>}

          {suggestion && (
            <div className="mt-3 animate-rise rounded-[6px] border border-pine-line bg-pine-soft/70 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-pine">
                  Suggested wording
                </span>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-pine/60">
                  {metaLine(suggestion.meta)}
                </span>
              </div>
              {inserted && comment === suggestion.data.comment ? (
                <p className="mt-1.5 text-[11px] leading-snug text-pine/80">
                  Inserted above. Edit it in place, or undo to get your previous text back.
                </p>
              ) : (
                <p className="mt-1.5 text-[12.5px] leading-[1.65] text-ink">{suggestion.data.comment}</p>
              )}
              {suggestion.data.focus && (
                <p className="mt-1.5 text-[11px] text-pine">
                  Suggested focus: <span className="font-medium">{suggestion.data.focus}</span>
                </p>
              )}
              <div className="mt-2.5 flex items-center gap-2">
                {!(inserted && comment === suggestion.data.comment) && (
                  <button
                    type="button"
                    onClick={() => {
                      setInserted(comment.trim() ? { previous: comment } : null);
                      setComment(suggestion.data.comment);
                      setSuggestion(null);
                    }}
                    className="btn btn-primary h-7 px-2.5 text-[11px]"
                  >
                    Use this
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSuggestion(null)}
                  className="btn btn-ghost h-7 px-2.5 text-[11px]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {audit && (
            <div className={cn("mt-3 animate-rise rounded-[6px] border p-3", VERDICT_STYLE[audit.data.verdict].box)}>
              <div className="flex items-center justify-between gap-3">
                <span className={VERDICT_STYLE[audit.data.verdict].chip}>{VERDICT_STYLE[audit.data.verdict].label}</span>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  {metaLine(audit.meta)}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-[1.6] text-ink-soft">{audit.data.message}</p>
              {audit.data.evidence && (
                <p className="mt-1.5 border-l-2 border-ink/15 pl-2 font-serif text-[13px] italic leading-snug text-ink-soft/80">
                  “{audit.data.evidence}”
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line px-5 py-3.5">
          <button type="button" onClick={submit} disabled={!canSave || saving} className="btn btn-primary">
            {saving ? "Saving…" : existing ? "Update review" : "File review"}
          </button>
          <Link href="/manager" className="btn btn-ghost">
            Cancel
          </Link>
          {existing && (
            <span className="text-[10.5px] text-muted">
              Editing replaces the {periodLabel(period, "short")} entry.
            </span>
          )}
          <span className="ml-auto text-[10.5px] text-muted">
            {canSave ? "Visible to the employee once filed." : `${Math.max(0, 20 - commentLength)} more characters needed.`}
          </span>
        </div>

        {error && (
          <div role="alert" className="border-t border-rust-line bg-rust-soft px-5 py-2.5 text-[11.5px] text-rust">
            {error}
          </div>
        )}
      </div>

      <aside className="space-y-4 wide:sticky wide:top-6">
        {previous && (
          <section className="card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-medium text-ink">Previous cycle</h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                {periodLabel(previous.period, "short")}
              </span>
            </div>
            <div className="px-4 py-3.5">
              <div className="flex items-baseline gap-2">
                <span className="num text-[22px] leading-none text-ink">
                  {((previous.output + previous.attendance + previous.teamwork) / 3).toFixed(1)}
                </span>
                <span className="num text-[10px] text-muted">/ 5</span>
                <span className="ml-auto flex items-center gap-2.5 font-mono text-[10px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span aria-hidden="true" className="h-[5px] w-[5px] rounded-[1px] bg-graphite" />
                    {previous.output}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span aria-hidden="true" className="h-[5px] w-[5px] rounded-[1px] bg-amber" />
                    {previous.attendance}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span aria-hidden="true" className="h-[5px] w-[5px] rounded-[1px] bg-pine" />
                    {previous.teamwork}
                  </span>
                </span>
              </div>
              <p className="mt-2.5 font-serif text-[14px] italic leading-[1.55] text-ink-soft">
                “{previous.comment}”
              </p>
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <Link
                href={`/manager/people/${employee.id}`}
                className="text-[11px] text-ink-soft transition-colors hover:text-ink"
              >
                Full history →
              </Link>
            </div>
          </section>
        )}

        <section className="card">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[12.5px] font-medium text-ink">How to write this well</h2>
          </div>
          <ul className="divide-y divide-line/70">
            {[
              "Name one piece of work, not a personality trait.",
              "If a score is a 2, say the gap in plain words.",
              "End on something that can be done by the next cycle.",
            ].map((line) => (
              <li key={line} className="flex gap-2.5 px-4 py-2.5 text-[11.5px] leading-[1.55] text-ink-soft">
                <span aria-hidden="true" className="mt-[7px] h-[3px] w-[3px] shrink-0 rounded-full bg-amber" />
                {line}
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-2.5 text-[10.5px] leading-relaxed text-muted">
            The consistency check compares your wording with the scores. It flags contradictions, not style.
          </p>
        </section>
      </aside>
    </div>
  );
}
