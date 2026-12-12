"use client";

import { useEffect, useRef, useState } from "react";
import { metaLine, postAi, type AiMetaClient, type AskData } from "@/lib/client-ai";
import { PersonChips, type PersonRef } from "./PersonChips";
import { cn } from "@/lib/cn";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  ids?: string[];
  meta?: AiMetaClient;
  followUp?: string;
  error?: boolean;
}

const STARTERS = [
  "Who hasn't been reviewed this month?",
  "Who is at risk this cycle?",
  "Who improved the most since last month?",
  "What is the average in Merchandising?",
];

export function AssistantThread({ people, period }: { people: PersonRef[]; period: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  async function send(text: string) {
    const question = text.trim();
    if (question.length < 4 || pending) return;
    const userMessage: Message = { id: `u-${Date.now()}`, role: "user", text: question };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setPending(true);

    const response = await postAi<AskData>({ intent: "ask", question, period });
    setPending(false);

    if (!response.ok || !response.data) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: response.error ?? "The assistant could not answer that.",
          error: true,
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: response.data!.answer,
        ids: response.data!.employeeIds,
        meta: response.meta,
        followUp: response.data!.suggestedFollowUp,
      },
    ]);
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-pine-line bg-pine-soft"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-pine" />
          </span>
          <div>
            <h2 className="text-[12.5px] font-medium leading-tight text-ink">Crystal Assistant</h2>
            <p className="text-[10px] text-muted">Reading {people.length} records, {period}</p>
          </div>
        </div>
        <span className="chip">Records only</span>
      </div>

      <div className="h-[46vh] min-h-[320px] overflow-y-auto px-4 py-4 sm:px-5">
        {messages.length === 0 && (
          <div className="mx-auto max-w-[520px] py-4">
            <p className="font-serif text-[22px] leading-tight text-ink">Ask about the cycle.</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Answers are built from the review table and nothing else: scores, comments, dates and cycle status. It
              will not guess a number it does not have.
            </p>
            <div className="mt-5 divide-y divide-line/70 rounded-[6px] border border-line">
              {STARTERS.map((starter, index) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => void send(starter)}
                  className="group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors first:rounded-t-[5px] last:rounded-b-[5px] hover:bg-[#f7f3e9]"
                >
                  <span className="num text-[9.5px] text-muted/70">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-[12px] text-ink-soft group-hover:text-ink">{starter}</span>
                  <span aria-hidden="true" className="ml-auto font-mono text-[10px] text-muted transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-[8px] rounded-br-[3px] border border-line bg-[#f1ece0] px-3 py-2 text-[12.5px] leading-relaxed text-ink">
                  {message.text}
                </div>
              </div>
            ) : (
              <div key={message.id} className="animate-rise">
                <div className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      message.error ? "border-rust-line bg-rust-soft" : "border-pine-line bg-pine-soft",
                    )}
                  >
                    <span className={cn("h-1 w-1 rounded-full", message.error ? "bg-rust" : "bg-pine")} />
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-[12.5px] leading-[1.7]", message.error ? "text-rust" : "text-ink-soft")}>
                      {message.text}
                    </p>
                    {message.ids && message.ids.length > 0 && <PersonChips ids={message.ids} people={people} />}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {message.meta && (
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/80">
                          {metaLine(message.meta)}
                        </span>
                      )}
                      {message.followUp && (
                        <button
                          type="button"
                          onClick={() => void send(message.followUp!)}
                          className="text-[10.5px] text-pine underline decoration-pine-line underline-offset-2 hover:text-ink"
                        >
                          {message.followUp} →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ),
          )}

          {pending && (
            <div className="flex items-center gap-2">
              <span className="dot-pulse flex gap-1">
                <span className="h-1 w-1 rounded-full bg-pine" />
                <span className="h-1 w-1 rounded-full bg-pine" />
                <span className="h-1 w-1 rounded-full bg-pine" />
              </span>
              <span className="text-[11px] text-muted">Reading the records…</span>
            </div>
          )}
          <div ref={bottom} />
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(input);
        }}
        className="border-t border-line px-3 py-3 sm:px-4"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            placeholder="Who hasn't been reviewed yet?"
            aria-label="Ask the assistant"
            className="field max-h-[120px] min-h-[38px] resize-none py-2 leading-snug"
          />
          <button
            type="submit"
            disabled={pending || input.trim().length < 4}
            className="btn btn-primary h-[38px] shrink-0"
          >
            Send
          </button>
        </div>
        <p className="mt-2 text-[10px] text-muted">
          Enter to send · Shift + Enter for a new line · answers never include people outside this team
        </p>
      </form>
    </div>
  );
}
