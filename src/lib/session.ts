import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Session } from "./types";

const COOKIE = "crystal_session";
const SECRET = process.env.SESSION_SECRET || "crystal-people-local-dev-secret";
const MAX_AGE = 60 * 60 * 24 * 7;

export function signSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySession(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", SECRET).update(payload).digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    if (!parsed?.employeeId || (parsed.role !== "manager" && parsed.role !== "employee")) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return verifySession(jar.get(COOKIE)?.value);
}

export async function setSessionCookie(session: Session): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, signSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function requireManager(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "manager") redirect("/employee");
  return session;
}

export async function requireEmployee(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "employee") redirect("/manager");
  return session;
}
