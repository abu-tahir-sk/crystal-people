import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";
import { Wordmark } from "@/components/Wordmark";

export const metadata = { title: "Sign in — Crystal People" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "manager" ? "/manager" : "/employee");

  return (
    <div className="grid min-h-dvh split:grid-cols-[minmax(0,45%)_1fr]">
      <section className="grain relative hidden flex-col justify-between overflow-hidden bg-pine px-10 py-10 text-[#eae5d8] split:flex">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -bottom-24 -right-28 h-[420px] w-[420px] opacity-[0.13]"
        >
          <g fill="none" stroke="#cfe0d2" strokeWidth="1">
            <path d="M200 32 352 120v168L200 376 48 288V120Z" />
            <path d="M200 32v344M48 120l152 88 152-88M48 288l152-80 152 80" />
            <path d="M200 32 120 208l80 168 80-168Z" />
          </g>
        </svg>

        <Wordmark tone="light" href="/login" />

        <div className="relative max-w-[26ch]">
          <div className="mb-5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#a3b8a9]">
            Performance cycle · FY 2026
          </div>
          <h1 className="font-serif text-[44px] leading-[1.04] tracking-[-0.015em] text-[#f4f0e4]">
            A quiet record of how the work is going.
          </h1>
          <p className="mt-5 max-w-[36ch] text-[13px] leading-relaxed text-[#bfcdbf]">
            Three dimensions, one written comment, once a month. Twenty people, and a trend you can actually read.
          </p>
        </div>

        <div className="relative flex items-center gap-4 border-t border-white/10 pt-4 text-[10px] uppercase tracking-[0.16em] text-[#93ab97]">
          <span>Crystal Group</span>
          <span aria-hidden="true">/</span>
          <span>Dhaka</span>
          <span className="ml-auto">Internal · Confidential</span>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[372px]">
          <div className="mb-9 lg:hidden">
            <Wordmark href="/login" />
          </div>

          <div className="kicker mb-3">Team performance</div>
          <h2 className="font-serif text-[32px] leading-tight tracking-[-0.01em] text-ink">Sign in</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            Use the work email issued to you. This prototype keeps accounts in code, not in an auth provider.
          </p>

          <LoginForm />

          <p className="mt-8 border-t border-line pt-4 text-[10.5px] leading-relaxed text-muted">
            Prototype build. Reviews are stored in Supabase when credentials are configured, otherwise in a local
            session store that resets with the server.
          </p>
        </div>
      </section>
    </div>
  );
}
