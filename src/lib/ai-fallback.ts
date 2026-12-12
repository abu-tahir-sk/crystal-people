import { DIMENSIONS, round1 } from "./rubric";
import type { TeamSnapshot } from "./snapshot";

/* Deterministic, rules-based versions of every AI feature. They are used when
   no API key is configured, and also as a safety net if the provider errors —
   the prototype should never show a dead button to a reviewer. */

export interface ScoreTriple {
  output: number;
  attendance: number;
  teamwork: number;
}

export interface FeedbackResult {
  comment: string;
  focus: string;
}

const FOCUS_BY_DIM: Record<string, string[]> = {
  output: [
    "the check before work leaves your desk",
    "accuracy in the numbers you send",
    "catching errors before the buyer does",
  ],
  attendance: [
    "start times and early notice",
    "fewer unplanned absences",
    "being on the floor for the morning briefing",
  ],
  teamwork: [
    "settling questions before they escalate",
    "handing work over cleanly",
    "asking peers for help earlier",
  ],
};

function pick(list: string[], seed: number): string {
  return list[Math.floor(Math.abs(seed)) % list.length];
}

/* A 3 is "the standard is met", so the next step is a stretch, not a deficit.
   Keeping the two lists apart stops the draft from telling a solid month to
   "reduce unplanned absences". */
const STRETCH_BY_DIM: Record<string, string[]> = {
  output: [
    "taking one piece of work from brief to delivery on your own",
    "the review step before work leaves your desk",
  ],
  attendance: [
    "planning cover around known peak weeks",
    "flagging clashes earlier so cover can be arranged",
  ],
  teamwork: [
    "bringing other departments into the conversation earlier",
    "coaching a newer colleague through a handover",
  ],
};

const STRENGTH: Record<string, string[]> = {
  output: [
    "The work itself held up: accurate, on time and with no rework asked of anyone else.",
    "Delivery was reliable this month and the detail was right first time.",
  ],
  attendance: [
    "Attendance was reliable throughout, including the early starts.",
    "You were present and punctual for the whole month, which kept cover simple.",
  ],
  teamwork: [
    "You were the person others went to, and you handled that without escalating.",
    "Handoffs across the team were clean and people knew where things stood.",
  ],
};

const GAP: Record<string, string[]> = {
  output: [
    "The work needed rework and that delay reached the next team.",
    "Too much of what went out needed checking by someone else first.",
  ],
  attendance: [
    "Unplanned absence put cover on the same two people each time.",
    "Late starts pushed the morning briefing back more than once.",
  ],
  teamwork: [
    "Handoffs still come through you rather than being settled directly.",
    "Peers are working around the process instead of with it.",
  ],
};

export function fallbackFeedback(input: {
  scores: ScoreTriple;
  note?: string;
  previous: { period: string; average: number; comment: string }[];
}): FeedbackResult {
  const entries = Object.entries(input.scores) as [string, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const strong = sorted[0];
  const weak = sorted[2];
  const avg = round1((input.scores.output + input.scores.attendance + input.scores.teamwork) / 3);
  const focus =
    weak[1] <= 2
      ? pick(FOCUS_BY_DIM[weak[0]], avg * 10 + weak[1])
      : pick(STRETCH_BY_DIM[weak[0]], avg * 10 + weak[1]);
  const last = input.previous[0];

  const opening =
    avg >= 4
      ? "A strong month."
      : avg >= 3
        ? "A steady month overall."
        : "This month fell short of what the role needs.";

  const strength = strong[1] >= 4 ? pick(STRENGTH[strong[0]], avg * 7 + strong[1]) : "";
  const gap = weak[1] <= 2 ? pick(GAP[weak[0]], avg * 3 + weak[1]) : "";

  let movement = "";
  if (last && Math.abs(avg - last.average) >= 0.4) {
    movement =
      avg > last.average
        ? ` That is a real improvement on ${last.average.toFixed(1)} last cycle.`
        : ` That is down from ${last.average.toFixed(1)} last cycle.`;
  }

  const close =
    avg >= 4
      ? "This is the standard to hold rather than the exception."
      : avg >= 3
        ? `Next cycle I want you to work on ${focus}.`
        : `I want a short written plan for ${focus}, agreed before the next review.`;

  const note = input.note?.trim() ? `You mentioned: ${input.note.trim().replace(/\.$/, "")}.` : "";

  return {
    comment: [opening + movement, strength, gap, note, close].filter(Boolean).join(" "),
    focus: focus.replace(/^the /, ""),
  };
}

/* ── consistency ──────────────────────────────────────────────────────────── */

const POSITIVE = [
  "excellent",
  "outstanding",
  "great",
  "strong",
  "superb",
  "fantastic",
  "delighted",
  "proud",
  "brilliant",
  "exceptional",
  "best",
  "exceeded",
  "impressed",
  "happy",
  "perfect",
  "flawless",
];
const NEGATIVE = [
  "poor",
  "missed",
  "late",
  "below",
  "disappointing",
  "fell short",
  "concern",
  "rework",
  "absent",
  "unreliable",
  "difficult",
  "again",
  "needs",
  "failed",
  "error",
  "escalat",
  "delay",
];

export interface ConsistencyResult {
  verdict: "aligned" | "note" | "conflict";
  message: string;
  evidence: string;
}

export function fallbackConsistency(input: {
  scores: ScoreTriple;
  comment: string;
}): ConsistencyResult {
  const text = input.comment.toLowerCase();
  const positive = POSITIVE.filter((w) => text.includes(w)).length;
  const negative = NEGATIVE.filter((w) => text.includes(w)).length;
  const vals = [input.scores.output, input.scores.attendance, input.scores.teamwork];
  const avg = vals.reduce((a, b) => a + b, 0) / 3;
  const lowest = Math.min(...vals);

  if (avg <= 2.6 && positive >= 2 && negative === 0) {
    return {
      verdict: "conflict",
      message: "The comment reads as praise but the scores sit below the standard. One of the two is wrong.",
      evidence: input.comment.split(/[.!?]/)[0]?.trim() ?? "",
    };
  }
  if (avg >= 4.2 && negative >= 2 && positive === 0) {
    return {
      verdict: "conflict",
      message: "The comment describes problems the scores do not reflect. The employee will be confused by this pairing.",
      evidence: input.comment.split(/[.!?]/)[0]?.trim() ?? "",
    };
  }
  if (lowest <= 2 && negative === 0) {
    return {
      verdict: "note",
      message: "There is a 1 or 2 in the scores that the comment never names. Say the gap plainly.",
      evidence: "",
    };
  }
  if (input.comment.trim().split(/\s+/).length < 25) {
    return {
      verdict: "note",
      message: "The comment is short and generic; it will not tell the employee what to do differently.",
      evidence: "",
    };
  }
  return {
    verdict: "aligned",
    message: "The tone of the comment matches the scores.",
    evidence: "",
  };
}

/* ── three-month summary ──────────────────────────────────────────────────── */

export interface SummaryResult {
  headline: string;
  body: string;
  trajectory: "rising" | "steady" | "slipping";
  actions: string[];
}

export function fallbackSummary(input: {
  reviews: { period: string; average: number; comment: string; scores: ScoreTriple }[];
}): SummaryResult {
  const reviews = [...input.reviews].sort((a, b) => a.period.localeCompare(b.period));
  if (!reviews.length) {
    return {
      headline: "No reviews yet",
      body: "There are no completed reviews to summarise. Once your manager submits the first one, the pattern will appear here.",
      trajectory: "steady",
      actions: [],
    };
  }
  const first = reviews[0];
  const last = reviews[reviews.length - 1];
  const change = round1(last.average - first.average);
  const trajectory = change >= 0.4 ? "rising" : change <= -0.4 ? "slipping" : "steady";
  const lowest = (Object.entries(last.scores) as [string, number][]).sort((a, b) => a[1] - b[1])[0];
  const label = DIMENSIONS.find((d) => d.key === lowest[0])?.label.toLowerCase() ?? "output";

  const headline =
    trajectory === "rising"
      ? `Moving in the right direction`
      : trajectory === "slipping"
        ? `A downward trend to arrest`
        : `Holding steady around ${last.average.toFixed(1)}`;

  const body =
    trajectory === "rising"
      ? `You moved from ${first.average.toFixed(1)} to ${last.average.toFixed(1)} across ${reviews.length} cycles, and the last comment reflects that: "${last.comment.split(".")[0]}." The progression is earned, not a blip, because it holds across more than one month.`
      : trajectory === "slipping"
        ? `Your average went from ${first.average.toFixed(1)} to ${last.average.toFixed(1)} over ${reviews.length} cycles. The drop is concentrated in ${label}. The written feedback is not hostile, but it is consistent, so this is a pattern rather than a bad week.`
        : `Your average has stayed close to ${last.average.toFixed(1)} across ${reviews.length} cycles. That is dependable, but flat: the scores show no movement on ${label}. Steady is a fair result; it is not yet a case for promotion.`;

  return {
    headline,
    body,
    trajectory,
    actions: [
      `Set one measurable target for ${label} this month and write it down.`,
      "Ask your manager to review the target at the mid-month check-in, not at the end.",
      "Keep a short weekly note of what you shipped, so the next review is evidence-led.",
    ],
  };
}

/* ── ask the assistant ────────────────────────────────────────────────────── */

export interface AskResult {
  answer: string;
  employeeIds: string[];
  suggestedFollowUp: string;
}

export function fallbackAsk(question: string, snapshot: TeamSnapshot): AskResult {
  const q = question.toLowerCase();
  const employees = snapshot.employees;
  const withCurrent = employees.filter((e) => e.current);
  const ranked = [...withCurrent].sort((a, b) => (b.current!.average ?? 0) - (a.current!.average ?? 0));
  const pending = employees.filter((e) => !e.current);

  const idOf = (names: string[]) =>
    employees.filter((e) => names.includes(e.name)).map((e) => e.id);

  if (/(not|un)?reviewed|pending|missing|outstanding|left|overdue|waiting/.test(q)) {
    if (!pending.length) {
      return {
        answer: `Everyone is reviewed for ${snapshot.periodLabel}. All ${snapshot.summary.total} reviews are in.`,
        employeeIds: [],
        suggestedFollowUp: "Which team is strongest this month?",
      };
    }
    return {
      answer: `${pending.length} of ${snapshot.summary.total} people have not been reviewed for ${snapshot.periodLabel}: ${pending
        .map((e) => e.name)
        .join(", ")}.`,
      employeeIds: pending.map((e) => e.id),
      suggestedFollowUp: "Who is at risk this month?",
    };
  }

  if (/risk|struggl|lowest|worst|concern|bottom|below|poor/.test(q)) {
    const low = ranked.slice(-3).reverse();
    if (!low.length) return noData(snapshot);
    return {
      answer: `The three lowest averages this cycle are ${low
        .map((e) => `${e.name} at ${e.current!.average.toFixed(1)}`)
        .join(", ")}. ${snapshot.summary.belowThresholdNames.length ? `${snapshot.summary.belowThresholdNames.join(" and ")} sit below the 3.0 line.` : "None are below 3.0, but these are the closest to it."}`,
      employeeIds: low.map((e) => e.id),
      suggestedFollowUp: "Who improved most since last month?",
    };
  }

  if (/improv|rising|progress|gained|better|most/.test(q)) {
    const movers = withCurrent
      .filter((e) => (e.delta ?? 0) > 0)
      .sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0))
      .slice(0, 3);
    if (!movers.length) {
      return {
        answer: `Nobody has improved on their previous average this cycle. ${snapshot.summary.unimprovedNames.length} people moved down.`,
        employeeIds: idOf(snapshot.summary.unimprovedNames),
        suggestedFollowUp: "Who is at risk this month?",
      };
    }
    return {
      answer: `Biggest movers are ${movers
        .map((e) => `${e.name} (${e.delta! > 0 ? "+" : ""}${e.delta!.toFixed(1)})`)
        .join(", ")} against their previous review.`,
      employeeIds: movers.map((e) => e.id),
      suggestedFollowUp: "Who is at risk this month?",
    };
  }

  if (/declin|drop|fall|slipping|down/.test(q)) {
    const down = withCurrent
      .filter((e) => (e.delta ?? 0) < 0)
      .sort((a, b) => (a.delta ?? 0) - (b.delta ?? 0));
    if (!down.length) {
      return {
        answer: "No one has slipped against their previous average this cycle.",
        employeeIds: [],
        suggestedFollowUp: "What is the team average?",
      };
    }
    return {
      answer: `${down.length} people are below their previous average: ${down
        .map((e) => `${e.name} (${e.delta!.toFixed(1)})`)
        .join(", ")}.`,
      employeeIds: down.map((e) => e.id),
      suggestedFollowUp: "Who is at risk this month?",
    };
  }

  if (/average|mean|team|overall|score/.test(q)) {
    return {
      answer: `The team average for ${snapshot.periodLabel} is ${snapshot.summary.teamAverage?.toFixed(1) ?? "not available"}, across ${snapshot.summary.reviewed} completed reviews. ${snapshot.departments
        .filter((d) => d.average !== null)
        .sort((a, b) => (b.average ?? 0) - (a.average ?? 0))
        .map((d) => `${d.name} ${d.average?.toFixed(1)}`)
        .join(", ")}.`,
      employeeIds: [],
      suggestedFollowUp: "Who hasn't been reviewed this month?",
    };
  }

  if (/department|team|merchandis|production|finance|design|compliance|quality/.test(q)) {
    const named = snapshot.departments.find((d) => q.includes(d.name.toLowerCase()));
    if (named) {
      const people = employees.filter((e) => e.department === named.name);
      return {
        answer: `${named.name} has ${named.headcount} people and an average of ${named.average?.toFixed(1) ?? "n/a"} this cycle. Completed reviews: ${people.filter((p) => p.current).length} of ${named.headcount}.`,
        employeeIds: people.map((e) => e.id),
        suggestedFollowUp: "Who hasn't been reviewed this month?",
      };
    }
  }

  return {
    answer: `I can answer from the current cycle and the three before it: who is still pending, team and department averages, who moved up or down, and who sits below 3.0. Ask one of those and I will give you names.`,
    employeeIds: [],
    suggestedFollowUp: "Who hasn't been reviewed this month?",
  };
}

function noData(snapshot: TeamSnapshot): AskResult {
  return {
    answer: `No reviews have been submitted for ${snapshot.periodLabel} yet, so there is nothing to rank. ${snapshot.summary.total} reviews are pending.`,
    employeeIds: [],
    suggestedFollowUp: "Who hasn't been reviewed this month?",
  };
}
