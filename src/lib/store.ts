import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import demoData from "@/data/demo.json";
import { reviewAverage, round1 } from "./rubric";
import type { Employee, EmployeeCycle, Review } from "./types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

/** True when both Supabase values are present. Surfaced in the sidebar. */
export const usingSupabase = Boolean(SUPABASE_URL && SERVICE_KEY);

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL!, SERVICE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

/* ── local demo store ─────────────────────────────────────────────────────── */

interface DemoState {
  reviews: Review[];
}

const globals = globalThis as unknown as { __crystalDemo?: DemoState };

function demo(): DemoState {
  if (!globals.__crystalDemo) {
    globals.__crystalDemo = { reviews: (demoData.reviews as Review[]).map((r) => ({ ...r })) };
  }
  return globals.__crystalDemo;
}

/* ── row mapping ──────────────────────────────────────────────────────────── */

interface ReviewRow {
  id: string;
  employee_id: string;
  period: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  created_by: string;
  created_at: string;
}

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    employeeId: row.employee_id,
    period: row.period,
    output: row.output_quality,
    attendance: row.attendance,
    teamwork: row.teamwork,
    comment: row.comment,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

function sortReviews(list: Review[]): Review[] {
  return [...list].sort((a, b) => (a.period === b.period ? b.createdAt.localeCompare(a.createdAt) : b.period.localeCompare(a.period)));
}

/* ── reads ────────────────────────────────────────────────────────────────── */

export async function getEmployees(): Promise<Employee[]> {
  if (usingSupabase) {
    const { data, error } = await db()
      .from("employees")
      .select("id, name, email, title, department, joined_at, manager_id")
      .order("name");
    if (error) throw new Error(`Supabase employees: ${error.message}`);
    return (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      title: row.title,
      department: row.department,
      joinedAt: row.joined_at,
      managerId: row.manager_id,
    }));
  }
  return [...(demoData.employees as Employee[])].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getEmployee(id: string): Promise<Employee | null> {
  if (usingSupabase) {
    const { data, error } = await db().from("employees").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`Supabase employee: ${error.message}`);
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      title: data.title,
      department: data.department,
      joinedAt: data.joined_at,
      managerId: data.manager_id,
    };
  }
  return (demoData.employees as Employee[]).find((e) => e.id === id) ?? null;
}

export async function getAllReviews(): Promise<Review[]> {
  if (usingSupabase) {
    const { data, error } = await db()
      .from("reviews")
      .select("id, employee_id, period, output_quality, attendance, teamwork, comment, created_by, created_at")
      .order("period", { ascending: false })
      .limit(1000);
    if (error) throw new Error(`Supabase reviews: ${error.message}`);
    return sortReviews((data ?? []).map(toReview));
  }
  return sortReviews(demo().reviews);
}

export async function getReviewsFor(employeeId: string): Promise<Review[]> {
  const all = await getAllReviews();
  return all.filter((r) => r.employeeId === employeeId);
}

export async function getReview(employeeId: string, period: string): Promise<Review | null> {
  if (usingSupabase) {
    const { data, error } = await db()
      .from("reviews")
      .select("id, employee_id, period, output_quality, attendance, teamwork, comment, created_by, created_at")
      .eq("employee_id", employeeId)
      .eq("period", period)
      .maybeSingle();
    if (error) throw new Error(`Supabase review: ${error.message}`);
    return data ? toReview(data as ReviewRow) : null;
  }
  return demo().reviews.find((r) => r.employeeId === employeeId && r.period === period) ?? null;
}

/* ── derived views ────────────────────────────────────────────────────────── */

export function buildCycle(employee: Employee, history: Review[], period: string): EmployeeCycle {
  const sorted = sortReviews(history.filter((r) => r.employeeId === employee.id));
  const review = sorted.find((r) => r.period === period) ?? null;
  const earlier = sorted.filter((r) => r.period < period);
  const previousAverage = earlier.length ? reviewAverage(earlier[0]) : null;
  const average = review ? reviewAverage(review) : null;

  return {
    employee,
    review,
    average,
    previousAverage,
    delta: average !== null && previousAverage !== null ? round1(average - previousAverage) : null,
    history: sorted,
  };
}

export async function getTeam(period: string): Promise<{
  employees: Employee[];
  cycles: EmployeeCycle[];
  reviews: Review[];
}> {
  const [employees, reviews] = await Promise.all([getEmployees(), getAllReviews()]);
  const cycles = employees
    .map((employee) => buildCycle(employee, reviews, period))
    .sort((a, b) => a.employee.name.localeCompare(b.employee.name));
  return { employees, cycles, reviews };
}

/* ── writes ───────────────────────────────────────────────────────────────── */

export async function saveReview(input: {
  employeeId: string;
  period: string;
  output: number;
  attendance: number;
  teamwork: number;
  comment: string;
  createdBy: string;
}): Promise<Review> {
  const payload = {
    employee_id: input.employeeId,
    period: input.period,
    output_quality: input.output,
    attendance: input.attendance,
    teamwork: input.teamwork,
    comment: input.comment.trim(),
    created_by: input.createdBy,
  };

  if (usingSupabase) {
    const { data, error } = await db()
      .from("reviews")
      .upsert(payload, { onConflict: "employee_id,period" })
      .select("id, employee_id, period, output_quality, attendance, teamwork, comment, created_by, created_at")
      .single();
    if (error) throw new Error(`Supabase save: ${error.message}`);
    return toReview(data as ReviewRow);
  }

  const state = demo();
  const existing = state.reviews.find(
    (r) => r.employeeId === input.employeeId && r.period === input.period,
  );
  const now = new Date().toISOString();
  if (existing) {
    Object.assign(existing, {
      output: input.output,
      attendance: input.attendance,
      teamwork: input.teamwork,
      comment: input.comment.trim(),
      createdBy: input.createdBy,
      createdAt: now,
    });
    return existing;
  }
  const created: Review = {
    id: `rev-${input.employeeId}-${input.period}-${Date.now().toString(36)}`,
    employeeId: input.employeeId,
    period: input.period,
    output: input.output,
    attendance: input.attendance,
    teamwork: input.teamwork,
    comment: input.comment.trim(),
    createdBy: input.createdBy,
    createdAt: now,
  };
  state.reviews.push(created);
  return created;
}
