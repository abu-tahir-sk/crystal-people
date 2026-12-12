"use client";

import { useActionState, useState } from "react";
import { signIn, type ActionState } from "@/app/actions";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/Avatar";

const DEMO_ACCOUNTS = [
  { email: "manager@crystal.group", name: "Sabbir Ahmed", role: "Manager", id: "mgr-01" },
  { email: "nusrat.jahan@crystal.group", name: "Nusrat Jahan", role: "Employee", id: "emp-01" },
  { email: "anika.tabassum@crystal.group", name: "Anika Tabassum", role: "Employee", id: "emp-19" },
];

const PASSWORD = "crystal2026";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(signIn, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="mt-8">
      <form action={action} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="flex items-baseline justify-between text-[12px] font-medium text-ink">
            Work email
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted/80">@crystal.group</span>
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
            className="field h-10"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="flex items-baseline justify-between text-[12px] font-medium text-ink">
            Password
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted/80">Shared in the brief</span>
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
            className="field h-10"
          />
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-[7px] border border-rust-line bg-rust-soft px-3 py-2 text-[11.5px] leading-snug text-rust"
          >
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn btn-primary h-10 w-full text-[13px]">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-9">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">Demo accounts</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <div className="mt-3.5 divide-y divide-line overflow-hidden rounded-[8px] border border-line bg-surface">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword(PASSWORD);
              }}
              className={cn(
                "group flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2",
                email === account.email && "bg-surface-2",
              )}
            >
              <Avatar name={account.name} id={account.id} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-ink">{account.name}</span>
                <span className="block truncate font-mono text-[9.5px] text-muted">{account.email}</span>
              </span>
              <span className={cn("chip", account.role === "Manager" ? "chip-pine" : "")}>{account.role}</span>
            </button>
          ))}
        </div>

        <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
          Every seeded email works with the password <span className="font-mono text-ink-soft">{PASSWORD}</span>. Click a
          row to fill the form.
        </p>
      </div>
    </div>
  );
}
