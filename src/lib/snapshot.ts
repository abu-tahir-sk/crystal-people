import type { EmployeeCycle } from "./types";
import { round1 } from "./rubric";
import { periodLabel } from "./dates";

export interface SnapshotEmployee {
  id: string;
  name: string;
  title: string;
  department: string;
  current: {
    output: number;
    attendance: number;
    teamwork: number;
    average: number;
    comment: string;
  } | null;
  previousAverage: number | null;
  delta: number | null;
  history: { period: string; average: number }[];
}

export interface TeamSnapshot {
  period: string;
  periodLabel: string;
  summary: {
    total: number;
    reviewed: number;
    pending: number;
    teamAverage: number | null;
    pendingNames: string[];
    belowThresholdNames: string[];
    unimprovedNames: string[];
  };
  departments: { name: string; headcount: number; average: number | null }[];
  employees: SnapshotEmployee[];
}

/**
 * The assistant only ever sees this object, built on the server. Counts and
 * averages are pre-computed so the model never has to do arithmetic and can
 * never invent a number.
 */
export function buildSnapshot(cycles: EmployeeCycle[], period: string): TeamSnapshot {
  const employees: SnapshotEmployee[] = cycles.map((cycle) => ({
    id: cycle.employee.id,
    name: cycle.employee.name,
    title: cycle.employee.title,
    department: cycle.employee.department,
    current: cycle.review
      ? {
          output: cycle.review.output,
          attendance: cycle.review.attendance,
          teamwork: cycle.review.teamwork,
          average: cycle.average ?? 0,
          comment: cycle.review.comment,
        }
      : null,
    previousAverage: cycle.previousAverage,
    delta: cycle.delta,
    history: cycle.history
      .slice(0, 4)
      .reverse()
      .map((r) => ({
        period: r.period,
        average: round1((r.output + r.attendance + r.teamwork) / 3),
      })),
  }));

  const reviewed = employees.filter((e) => e.current !== null);
  const averages = reviewed.map((e) => e.current!.average);
  const teamAverage = averages.length
    ? round1(averages.reduce((sum, n) => sum + n, 0) / averages.length)
    : null;

  const byDept = new Map<string, number[]>();
  employees.forEach((e) => {
    if (!e.current) return;
    const list = byDept.get(e.department) ?? [];
    list.push(e.current.average);
    byDept.set(e.department, list);
  });

  const departments = [...new Set(employees.map((e) => e.department))]
    .sort()
    .map((name) => {
      const scores = byDept.get(name) ?? [];
      return {
        name,
        headcount: employees.filter((e) => e.department === name).length,
        average: scores.length ? round1(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      };
    });

  return {
    period,
    periodLabel: periodLabel(period),
    summary: {
      total: employees.length,
      reviewed: reviewed.length,
      pending: employees.length - reviewed.length,
      teamAverage,
      pendingNames: employees.filter((e) => !e.current).map((e) => e.name),
      belowThresholdNames: reviewed
        .filter((e) => (e.current?.average ?? 5) < 3)
        .map((e) => e.name),
      unimprovedNames: reviewed
        .filter((e) => e.delta !== null && e.delta < 0)
        .map((e) => e.name),
    },
    departments,
    employees,
  };
}
