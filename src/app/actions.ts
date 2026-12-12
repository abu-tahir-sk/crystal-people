"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authenticate } from "@/lib/directory";
import { clearSessionCookie, getSession, setSessionCookie } from "@/lib/session";
import { getEmployee, saveReview } from "@/lib/store";
import { currentPeriod, shiftPeriod } from "@/lib/dates";

export interface ActionState {
  error?: string;
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your work email and password." };

  const user = authenticate(email, password);
  if (!user) return { error: "That email and password do not match anyone on the team." };

  await setSessionCookie({ employeeId: user.id, role: user.role });
  redirect(user.role === "manager" ? "/manager" : "/employee");
}

export async function signOut(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}

export interface SaveReviewInput {
  employeeId: string;
  period: string;
  output: number;
  attendance: number;
  teamwork: number;
  comment: string;
}

export async function submitReview(input: SaveReviewInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session || session.role !== "manager") return { ok: false, error: "Only managers can submit reviews." };

  const employee = await getEmployee(input.employeeId);
  if (!employee) return { ok: false, error: "Unknown employee." };

  const period = input.period;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return { ok: false, error: "Pick a valid review cycle." };

  const oldest = shiftPeriod(currentPeriod(), -12);
  if (period > currentPeriod() || period < oldest) {
    return { ok: false, error: "Reviews can only be filed for the current or recent cycles." };
  }

  const scores = [input.output, input.attendance, input.teamwork];
  if (scores.some((s) => !Number.isInteger(s) || s < 1 || s > 5)) {
    return { ok: false, error: "Each dimension needs a score between 1 and 5." };
  }

  const comment = input.comment.trim();
  if (comment.length < 20) return { ok: false, error: "The comment needs at least 20 characters to be useful." };
  if (comment.length > 1200) return { ok: false, error: "Keep the comment under 1,200 characters." };

  try {
    await saveReview({
      employeeId: employee.id,
      period,
      output: input.output,
      attendance: input.attendance,
      teamwork: input.teamwork,
      comment,
      createdBy: session.employeeId,
    });
  } catch (error) {
    console.error("[save-review]", error);
    return { ok: false, error: "Could not save to the database. Nothing was lost, try again." };
  }

  revalidatePath("/manager");
  revalidatePath(`/manager/people/${employee.id}`);
  revalidatePath("/employee");
  return { ok: true };
}
