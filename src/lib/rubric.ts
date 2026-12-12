import type { Dimension, Review, ReviewScores } from "./types";

export const DIMENSIONS: {
  key: Dimension;
  label: string;
  hint: string;
  rubric: Record<number, string>;
}[] = [
  {
    key: "output",
    label: "Output quality",
    hint: "Accuracy, completeness and pace of the work itself.",
    rubric: {
      1: "Rework is routine; deadlines are missed without warning.",
      2: "Inconsistent; needs close supervision to land on time.",
      3: "Meets the standard expected for the role.",
      4: "Reliably strong; improves the process around the work.",
      5: "Sets the benchmark the rest of the team is measured against.",
    },
  },
  {
    key: "attendance",
    label: "Attendance",
    hint: "Reliability of presence, punctuality and cover.",
    rubric: {
      1: "Frequent unplanned absence; start times unreliable.",
      2: "Several gaps this month; cover needed most weeks.",
      3: "Present and punctual as agreed.",
      4: "Dependable, and flexible when the schedule moves.",
      5: "Exemplary; covers for others without being asked.",
    },
  },
  {
    key: "teamwork",
    label: "Teamwork",
    hint: "How the person works with peers and other departments.",
    rubric: {
      1: "Works in isolation; recurring friction with peers.",
      2: "Limited collaboration; escalates rather than resolves.",
      3: "Cooperative and responsive to requests.",
      4: "Actively unblocks others; trusted across departments.",
      5: "Raises the standard for how the team works together.",
    },
  },
];

export const SCORE_WORDS = ["Well below", "Below", "On standard", "Strong", "Exceptional"];

export function scoreLabel(score: number): string {
  return SCORE_WORDS[Math.max(1, Math.min(5, score)) - 1] ?? "";
}

export function averageOf(scores: ReviewScores): number {
  return round1((scores.output + scores.attendance + scores.teamwork) / 3);
}

export function reviewAverage(review: Pick<Review, "output" | "attendance" | "teamwork">): number {
  return averageOf({
    output: review.output,
    attendance: review.attendance,
    teamwork: review.teamwork,
  });
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Coarse banding used for colour + wording decisions across the UI. */
export function band(avg: number | null): "strong" | "steady" | "watch" | "none" {
  if (avg === null) return "none";
  if (avg >= 4) return "strong";
  if (avg >= 3.2) return "steady";
  return "watch";
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
