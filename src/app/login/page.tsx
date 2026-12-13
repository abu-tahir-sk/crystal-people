import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";
import { Wordmark } from "@/components/Wordmark";

export const metadata = { title: "Sign in — Crystal People" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "manager" ? "/manager" : "/employee");

  return (
    <div className="grid min-h-dvh split:grid-cols-[minmax(0,46%)_1fr]">
      <section className="grain relative hidden flex-col justify-between overflow-hidden bg-rail px-11 py-11 text-[#eae5d8] split:flex">
        {/* Engraved plate: a fine grid with the crystal mark set into it. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #e9e3d3 1px, transparent 1px), linear-gradient(to bottom, #e9e3d3 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -bottom-40 -right-40 h-[520px] w-[520px] opacity-[0.12]"
        >
          <g fill="none" stroke="#cfe0d2" strokeWidth="0.9">
            <path d="M200 32 352 120v168L200 376 48 288V120Z" />
            <path d="M200 32v344M48 120l152 88 152-88M48 288l152-80 152 80" />
            <path d="M200 32 120 208l80 168 80-168Z" />
            <path d="M48 120 200 208 352 120M48 288l152-80 152 80" strokeDasharray="3 6" />
          </g>
        </svg>

        <div className="relative flex items-center justify-between">
          <Wordmark tone="light" href="/login" />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#7f998c]">Internal</span>
        </div>

        <div className="relative max-w-[30ch]">
          <div className="mb-6 flex items-center gap-3 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.2em] text-[#a3b8a9]">
            <span aria-hidden="true" className="h-px w-8 bg-[#4d6b5d]" />
            Performance cycle · FY 2026
          </div>
          <h1 className="font-serif text-[47px] leading-[1.02] tracking-[-0.02em] text-[#f6f2e5]">
            A quiet record of how the work is going.
          </h1>
          <p className="mt-6 max-w-[38ch] text-[13px] leading-[1.7] text-[#b9c9bd]">
            Three dimensions, one written comment, once a month. Twenty people, and a trend you can actually read.
          </p>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-[8px] border border-white/10 bg-rail/80 backdrop-blur">
            {[
              ["20", "People in the cycle"],
              ["3", "Dimensions scored"],
              ["Monthly", "Review cadence"],
            ].map(([value, label]) => (
              <div key={label} className="px-4 py-3.5">
                <div className="font-serif text-[21px] leading-none text-[#f0ecdf]">{value}</div>
                <div className="mt-1.5 font-mono text-[8.5px] uppercase leading-tight tracking-[0.12em] text-[#7f998c]">
                  {label}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 font-mono text-[9px] uppercase tracking-[0.16em] text-[#6d8a7c]">
            <span>Crystal Group</span>
            <span aria-hidden="true">/</span>
            <span>Dhaka</span>
            <span className="ml-auto">Confidential</span>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center bg-paper px-6 py-12 sm:px-10">
        <div className="w-full max-w-[392px]">
          <div className="mb-10 split:hidden">
            <Wordmark href="/login" />
          </div>

          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-7 bg-line-strong" />
            <span className="kicker">Team performance</span>
          </div>
          <h2 className="mt-3 font-serif text-[36px] leading-none tracking-[-0.015em] text-ink">Sign in</h2>
          <p className="mt-3 text-[12.5px] leading-[1.65] text-muted">
            Use the work email issued to you. This prototype keeps accounts in code, not in an auth provider.
          </p>

          <LoginForm />

          <p className="mt-9 border-t border-line pt-4 text-[10.5px] leading-relaxed text-muted">
            Prototype build. Reviews are stored in Supabase when credentials are configured, otherwise in a local
            session store that resets with the server.
          </p>
        </div>
      </section>
    </div>
  );
}
