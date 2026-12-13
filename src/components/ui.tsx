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
      <h2 className="section-title">{children}</h2>
      {action}
    </div>
  );
}

/**
 * A cell in a stat strip. The number is the loudest thing; the label sits above
 * it in mono so the eye can skip the strip and still land on the figures.
 */
export function Stat({
  label,
  value,
  suffix,
  sub,
  tone = "default",
  kind = "number",
}: {
  label: string;
  value: React.ReactNode;
  suffix?: string;
  sub?: React.ReactNode;
  tone?: "default" | "pine" | "amber" | "rust";
  /** "word" renders a serif label (Teamwork, Attendance) instead of a numeral. */
  kind?: "number" | "word";
}) {
  const color =
    tone === "pine" ? "text-pine" : tone === "amber" ? "text-amber" : tone === "rust" ? "text-rust" : "text-ink";
  return (
    <div className="px-5 py-[18px]">
      <div className="flex items-center gap-2">
        <span className="kicker text-[9.5px]">{label}</span>
      </div>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span
          className={cn(
            kind === "word"
              ? "font-serif text-[23px] font-normal leading-[1.05] tracking-[-0.01em]"
              : "num text-[27px] font-normal leading-none tracking-[-0.03em]",
            color,
          )}
        >
          {value}
        </span>
        {suffix && <span className="text-[11.5px] text-muted">{suffix}</span>}
      </div>
      {sub && <div className="mt-2.5 text-[11.5px] leading-snug text-muted">{sub}</div>}
    </div>
  );
}

export function Progress({
  value,
  tone = "pine",
  height = 3,
}: {
  value: number;
  tone?: "pine" | "ink" | "brass";
  height?: number;
}) {
  const fill = tone === "pine" ? "bg-pine" : tone === "brass" ? "bg-brass" : "bg-ink";
  return (
    <div className="w-full overflow-hidden rounded-full bg-[#dcd5c4]" style={{ height }}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", fill)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function StatusChip({ filed, below }: { filed: boolean; below?: boolean }) {
  if (filed)
    return (
      <span className="chip chip-pine">
        <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-pine" />
        Filed
      </span>
    );
  if (below) return <span className="chip chip-rust">Watch</span>;
  return <span className="chip chip-amber">Pending</span>;
}

export function Delta({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return <span className="num text-[11.5px] text-muted/70">—</span>;
  if (Math.abs(value) < 0.05) return <span className="num text-[11.5px] text-muted">0.0{suffix}</span>;
  const up = value > 0;
  return (
    <span className={cn("num inline-flex items-center gap-0.5 text-[11.5px]", up ? "text-pine" : "text-rust")}>
      <span aria-hidden="true" className="text-[10px]">
        {up ? "▲" : "▼"}
      </span>
      {Math.abs(value).toFixed(1)}
      {suffix}
    </span>
  );
}

/** Dimension identity dots, reused wherever the three scores are shown. */
export const DIM_TONE = {
  output: { dot: "bg-graphite", text: "text-graphite" },
  attendance: { dot: "bg-amber", text: "text-amber" },
  teamwork: { dot: "bg-pine", text: "text-pine" },
} as const;

export function DimDot({ dim }: { dim: keyof typeof DIM_TONE }) {
  return <span aria-hidden="true" className={cn("dot-dim", DIM_TONE[dim].dot)} />;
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
