export interface AiMetaClient {
  provider: "live" | "demo";
  model: string;
  ms: number;
  note?: string;
}

export interface FeedbackData {
  comment: string;
  focus: string;
}

export interface ConsistencyData {
  verdict: "aligned" | "note" | "conflict";
  message: string;
  evidence: string;
}

export interface SummaryData {
  headline: string;
  body: string;
  trajectory: "rising" | "steady" | "slipping";
  actions: string[];
}

export interface AskData {
  answer: string;
  employeeIds: string[];
  suggestedFollowUp: string;
}

export interface AiEnvelope<T> {
  ok: boolean;
  data?: T;
  meta?: AiMetaClient;
  error?: string;
}

export async function postAi<T>(body: Record<string, unknown>): Promise<AiEnvelope<T>> {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json()) as AiEnvelope<T>;
    if (!response.ok || !payload.ok) {
      return { ok: false, error: payload.error ?? "The assistant could not answer that." };
    }
    return payload;
  } catch {
    return { ok: false, error: "Network error. Check the connection and try again." };
  }
}

export function metaLine(meta?: AiMetaClient): string {
  if (!meta) return "";
  const seconds = (meta.ms / 1000).toFixed(1);
  if (meta.provider === "live") return `${meta.model} · ${seconds}s`;
  return `Local rules engine · ${seconds}s`;
}
