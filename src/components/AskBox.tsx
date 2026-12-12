"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { metaLine, postAi, type AiEnvelope, type AiMetaClient, type AskData } from "@/lib/client-ai";
import { PersonChips, type PersonRef } from "./PersonChips";

export function AskBox({
  people,
  period,
  suggestions,
}: {
  people: PersonRef[];
  period: string;
  suggestions: string[];
}) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ data: AskData; meta?: AiMetaClient } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 4 || pending) return;
    setPending(true);
    setError(null);
    const response: AiEnvelope<AskData> = await postAi<AskData>({
      intent: "ask",
      question: trimmed,
      period,
    });
    setPending(false);
    if (!response.ok || !response.data) {
      setError(response.error ?? "Something went wrong.");
      return;
    }
    setResult({ data: response.data, meta: response.meta });
    setQuestion("");
  }

  return (
    <section className="card">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-pine-line bg-pine-soft"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-pine" />
          </span>
          <h2 className="text-[12.5px] font-medium text-ink">Ask Crystal</h2>
        </div>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">Assistant</span>
      </div>

      <div className="px-4 pb-3 pt-3.5">
        {!result && !pending && (
          <p className="text-[12px] leading-relaxed text-muted">
            Questions about this cycle, answered from the review records only.
          </p>
        )}

        {pending && (
          <div className="flex items-center gap-1.5 py-1">
            <span className="dot-pulse flex gap-1">
              <span className="h-1 w-1 rounded-full bg-pine" />
              <span className="h-1 w-1 rounded-full bg-pine" />
              <span className="h-1 w-1 rounded-full bg-pine" />
            </span>
            <span className="text-[11px] text-muted">Reading the cycle…</span>
          </div>
        )}

        {result && (
          <div className="animate-rise">
            <p className="text-[12.5px] leading-[1.6] text-ink-soft">{result.data.answer}</p>
            <PersonChips ids={result.data.employeeIds} people={people} />
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/70 pt-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted/80">
                {metaLine(result.meta)}
              </span>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="text-[10.5px] text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {error && <p className="text-[11.5px] leading-snug text-rust">{error}</p>}
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
        {suggestions.slice(0, 3).map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => send(suggestion)}
            disabled={pending}
            className="rounded-full border border-line bg-[#f8f5ee] px-2.5 py-1 text-[10.5px] text-ink-soft transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(question);
        }}
        className="flex items-center gap-2 border-t border-line px-3 py-2.5"
      >
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Who is at risk this month?"
          aria-label="Ask a question about the team"
          className="h-7 min-w-0 flex-1 bg-transparent text-[12px] text-ink placeholder:text-muted/70 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending || question.trim().length < 4}
          aria-label="Send question"
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-[4px] border transition-colors",
            question.trim().length >= 4 && !pending
              ? "border-pine bg-pine text-[#f2efe6] hover:bg-[#173b30]"
              : "border-line bg-[#f2eee5] text-muted",
          )}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </section>
  );
}
