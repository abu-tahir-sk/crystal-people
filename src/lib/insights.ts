import { periodLabel } from "./dates";
import type { Review } from "./types";
import { reviewAverage, round1 } from "./rubric";

export interface InsightPoint {
  label: string;
  output: number;
  attendance: number;
  teamwork: number;
}

export function trendPoints(reviews: Review[], count = 4): InsightPoint[] {
  return [...reviews]
    .slice(0, count)
    .reverse()
    .map((review) => ({
      label: periodLabel(review.period, "short").split(" ")[0],
      output: review.output,
      attendance: review.attendance,
      teamwork: review.teamwork,
    }));
}

export function averageScores(reviews: Review[]): { output: number; attendance: number; teamwork: number } | null {
  if (!reviews.length) return null;
  return {
    output: round1(reviews.reduce((sum, r) => sum + r.output, 0) / reviews.length),
    attendance: round1(reviews.reduce((sum, r) => sum + r.attendance, 0) / reviews.length),
    teamwork: round1(reviews.reduce((sum, r) => sum + r.teamwork, 0) / reviews.length),
  };
}

export function latestDelta(reviews: Review[]): number | null {
  if (reviews.length < 2) return null;
  return round1(reviewAverage(reviews[0]) - reviewAverage(reviews[1]));
}

/** Change between the newest review and the oldest one in the window. */
export function windowDelta(reviews: Review[], window = 3): number | null {
  if (reviews.length < 2) return null;
  const slice = reviews.slice(0, window);
  return round1(reviewAverage(slice[0]) - reviewAverage(slice[slice.length - 1]));
}

export function dimensionExtremes(reviews: Review[]): {
  strongest: { key: "output" | "attendance" | "teamwork"; value: number } | null;
  weakest: { key: "output" | "attendance" | "teamwork"; value: number } | null;
} {
  const averages = averageScores(reviews.slice(0, 3));
  if (!averages) return { strongest: null, weakest: null };
  const entries = Object.entries(averages) as ["output" | "attendance" | "teamwork", number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  return { strongest: { key: sorted[0][0], value: sorted[0][1] }, weakest: { key: sorted.at(-1)![0], value: sorted.at(-1)![1] } };
}
