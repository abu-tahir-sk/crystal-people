import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getEmployee, getReviewsFor, getTeam } from "@/lib/store";
import { buildSnapshot } from "@/lib/snapshot";
import { askTeam, auditConsistency, draftFeedback, employeeSummary } from "@/lib/ai";
import { averageOf } from "@/lib/rubric";
import { currentPeriod } from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Modest in-process limiter: enough to stop a looping client from burning a
   free-tier quota, not a substitute for real infrastructure. */
const buckets = new Map<string, number[]>();
const WINDOW_MS = 5 * 60 * 1000;
const LIMIT = 40;

function allow(userId: string): boolean {
  const now = Date.now();
  const hits = (buckets.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT) {
    buckets.set(userId, hits);
    return false;
  }
  hits.push(now);
  buckets.set(userId, hits);
  return true;
}

function bad(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

const isScore = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 5;

function readScores(value: unknown): { output: number; attendance: number; teamwork: number } | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!isScore(v.output) || !isScore(v.attendance) || !isScore(v.teamwork)) return null;
  return { output: v.output, attendance: v.attendance, teamwork: v.teamwork };
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return bad("Not signed in.", 401);
  if (!allow(session.employeeId)) return bad("Too many requests. Give it a minute.", 429);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return bad("Malformed request body.");
  }

  const intent = body.intent;
  const managerOnly = intent !== "summary";
  if (managerOnly && session.role !== "manager") return bad("Managers only.", 403);

  const period =
    typeof body.period === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(body.period)
      ? body.period
      : currentPeriod();

  try {
    if (intent === "feedback" || intent === "consistency") {
      const employeeId = String(body.employeeId ?? "");
      const employee = await getEmployee(employeeId);
      if (!employee) return bad("Unknown employee.");
      const scores = readScores(body.scores);
      if (!scores) return bad("Scores must be whole numbers from 1 to 5.");

      const history = (await getReviewsFor(employee.id)).slice(0, 3);

      if (intent === "feedback") {
        const result = await draftFeedback({
          name: employee.name,
          title: employee.title,
          department: employee.department,
          period,
          scores,
          note: typeof body.note === "string" ? body.note.slice(0, 400) : undefined,
          previous: history.map((r) => ({
            period: r.period,
            average: averageOf({ output: r.output, attendance: r.attendance, teamwork: r.teamwork }),
            scores: { output: r.output, attendance: r.attendance, teamwork: r.teamwork },
            comment: r.comment,
          })),
        });
        return NextResponse.json({ ok: true, ...result });
      }

      const comment = typeof body.comment === "string" ? body.comment.trim() : "";
      if (comment.length < 8) return bad("Write a little more before checking it.");
      const result = await auditConsistency({
        name: employee.name,
        period,
        scores,
        comment: comment.slice(0, 2000),
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (intent === "summary") {
      const employeeId =
        session.role === "employee" ? session.employeeId : String(body.employeeId ?? "");
      if (!employeeId) return bad("Which employee?");
      const employee = await getEmployee(employeeId);
      if (!employee) return bad("Unknown employee.");

      const reviews = (await getReviewsFor(employee.id)).slice(0, 3).reverse();
      const result = await employeeSummary({
        name: employee.name,
        title: employee.title,
        department: employee.department,
        reviews: reviews.map((r) => ({
          period: r.period,
          average: averageOf({ output: r.output, attendance: r.attendance, teamwork: r.teamwork }),
          scores: { output: r.output, attendance: r.attendance, teamwork: r.teamwork },
          comment: r.comment,
        })),
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (intent === "ask") {
      const question = typeof body.question === "string" ? body.question.trim().slice(0, 300) : "";
      if (question.length < 4) return bad("Ask a full question.");
      const team = await getTeam(period);
      const snapshot = buildSnapshot(team.cycles, period);
      const result = await askTeam(question, snapshot);
      return NextResponse.json({ ok: true, ...result });
    }

    return bad("Unknown intent.");
  } catch (error) {
    console.error("[ai]", error);
    return bad("The assistant could not complete that. Try again.", 502);
  }
}
