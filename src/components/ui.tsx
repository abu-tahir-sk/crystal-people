import Link from "next/link";
import { cn } from "@/lib/cn";

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("kicker", className)}>{children}</div>;
}

export function SectionTitle({
  children,
  action,
  className,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <h2 className="text-[13px] font-medium tracking-[-0.005em] text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  suffix,
  sub,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  suffix?: string;
  sub?: React.ReactNode;
  tone?: "default" | "pine" | "amber" | "rust";
}) {
  const color =
    tone === "pine" ? "text-pine" : tone === "amber" ? "text-amber" : tone === "rust" ? "text-rust" : "text-ink";
  return (
    <div className="px-5 py-4">
      <div className="kicker">{label}</div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className={cn("num text-[24px] leading-none", color)}>{value}</span>
        {suffix && <span className="num text-[11px] text-muted">{suffix}</span>}
      </div>
      {sub && <div className="mt-2 text-[11.5px] leading-snug text-muted">{sub}</div>}
    </div>
  );
}

export function Progress({ value, tone = "pine" }: { value: number; tone?: "pine" | "ink" }) {
  return (
    <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#ddd6c7]">
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone === "pine" ? "bg-pine" : "bg-ink")}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function StatusChip({ filed, below }: { filed: boolean; below?: boolean }) {
  if (filed) return <span className="chip chip-pine">Filed</span>;
  if (below) return <span className="chip chip-rust">Watch</span>;
  return <span className="chip chip-amber">Pending</span>;
}

export function Delta({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return <span className="num text-[11.5px] text-muted">—</span>;
  if (Math.abs(value) < 0.05) return <span className="num text-[11.5px] text-muted">0.0{suffix}</span>;
  const up = value > 0;
  return (
    <span className={cn("num inline-flex items-center gap-0.5 text-[11.5px]", up ? "text-pine" : "text-rust")}>
      <span aria-hidden="true">{up ? "↑" : "↓"}</span>
      {Math.abs(value).toFixed(1)}
      {suffix}
    </span>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-start gap-2 px-5 py-10">
      <p className="text-[13px] font-medium text-ink">{title}</p>
      <p className="max-w-[42ch] text-[12.5px] leading-relaxed text-muted">{body}</p>
      {action && (
        <Link href={action.href} className="btn btn-ghost mt-2">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[12.5px] font-medium text-ink">
          {label}
        </label>
        {hint && <span className="text-[11px] text-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
