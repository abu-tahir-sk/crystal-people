"use client";

import { useActionState, useState } from "react";
import { signIn, type ActionState } from "@/app/actions";
import { cn } from "@/lib/cn";

const DEMO_ACCOUNTS = [
  { email: "manager@crystal.group", name: "Sabbir Ahmed", role: "Manager" },
  { email: "nusrat.jahan@crystal.group", name: "Nusrat Jahan", role: "Employee" },
  { email: "anika.tabassum@crystal.group", name: "Anika Tabassum", role: "Employee" },
];

const PASSWORD = "crystal2026";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(signIn, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="mt-7">
      <form action={action} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-[12px] font-medium text-ink">
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@crystal.group"
            className="field"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-[12px] font-medium text-ink">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="field"
          />
        </div>

        {state.error && (
          <p role="alert" className="rounded-[5px] border border-rust-line bg-rust-soft px-3 py-2 text-[11.5px] leading-snug text-rust">
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn btn-primary h-10 w-full">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-7">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">Demo accounts</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <div className="mt-3 divide-y divide-line rounded-[6px] border border-line bg-surface/70">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword(PASSWORD);
              }}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[#f4efe4]",
                email === account.email && "bg-[#f4efe4]",
              )}
            >
              <span className="flex-1 min-w-0">
                <span className="block truncate text-[12px] font-medium text-ink">{account.name}</span>
                <span className="block truncate font-mono text-[10px] text-muted">{account.email}</span>
              </span>
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-[0.1em]",
                  account.role === "Manager" ? "text-pine" : "text-muted",
                )}
              >
                {account.role}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          Every seeded email works with the password <span className="font-mono text-ink-soft">{PASSWORD}</span>. Tap a
          row to fill the form.
        </p>
      </div>
    </div>
  );
}
