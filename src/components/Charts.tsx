import { cn } from "@/lib/cn";

export interface TrendPoint {
  label: string;
  output: number;
  attendance: number;
  teamwork: number;
}

/* Dimension identity, fixed across the product: output is graphite,
   attendance is brass, teamwork is green. */
const SERIES = [
  { key: "output" as const, label: "Output", color: "#2b2a23", dash: "" },
  { key: "attendance" as const, label: "Attendance", color: "#9c6620", dash: "5 4" },
  { key: "teamwork" as const, label: "Teamwork", color: "#1a4c3d", dash: "" },
];

const W = 680;
const H = 218;
const PAD = { left: 26, right: 18, top: 18, bottom: 30 };

/**
 * Hand-drawn SVG rather than a chart library: the grid, labels and line weights
 * are set to match the rest of the interface.
 */
export function TrendChart({ points, compact = false }: { points: TrendPoint[]; compact?: boolean }) {
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const n = Math.max(points.length, 1);
  const x = (i: number) => PAD.left + (n === 1 ? plotW / 2 : (i * plotW) / (n - 1));
  const y = (v: number) => PAD.top + ((5 - v) / 4) * plotH;
  const last = points[points.length - 1];

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Score trend across ${points.map((p) => p.label).join(", ")}`}
      >
        {/* Below-standard zone: everything under 3.0. */}
        <rect
          x={PAD.left}
          y={y(3)}
          width={plotW}
          height={y(1) - y(3)}
          fill="#922f1e"
          opacity="0.028"
        />

        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(v)}
              y2={y(v)}
              stroke={v === 3 ? "#d3cab5" : "#e6e0d2"}
              strokeWidth={v === 3 ? 1 : 0.7}
              strokeDasharray={v === 3 ? "0" : "2 5"}
            />
            <text
              x={PAD.left - 10}
              y={y(v) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="#938c7b"
              fontFamily="var(--font-mono)"
            >
              {v}
            </text>
          </g>
        ))}

        <text
          x={W - PAD.right}
          y={y(3) - 6}
          textAnchor="end"
          fontSize="8"
          letterSpacing="0.12em"
          fill="#a89f8b"
          fontFamily="var(--font-mono)"
        >
          STANDARD
        </text>

        {SERIES.map((series) => {
          const d = points
            .map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p[series.key]).toFixed(1)}`)
            .join(" ");
          return (
            <g key={series.key}>
              <path
                d={d}
                fill="none"
                stroke={series.color}
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={series.dash}
              />
              {points.map((p, i) => {
                const isLast = i === points.length - 1;
                return (
                  <circle
                    key={p.label + i}
                    cx={x(i)}
                    cy={y(p[series.key])}
                    r={isLast ? 3.2 : 2.4}
                    fill={isLast ? series.color : "#fdfcf8"}
                    stroke={series.color}
                    strokeWidth={1.5}
                  />
                );
              })}
            </g>
          );
        })}

        {points.map((p, i) => (
          <text
            key={p.label}
            x={x(i)}
            y={H - 9}
            textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
            fontSize="9.5"
            fill="#6c6657"
            fontFamily="var(--font-mono)"
            letterSpacing="0.08em"
          >
            {p.label.toUpperCase()}
          </text>
        ))}
      </svg>

      {!compact && (
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
          {SERIES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-2 text-[10.5px] text-muted">
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-4"
                style={{
                  backgroundColor: s.color,
                  backgroundImage:
                    s.dash === "5 4"
                      ? `repeating-linear-gradient(90deg, ${s.color} 0 5px, transparent 5px 9px)`
                      : undefined,
                }}
              />
              <span className="text-ink-soft">{s.label}</span>
              {last && <span className="num text-[10.5px] text-muted">{last[s.key].toFixed(1)}</span>}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sparkline({ values, width = 84, height = 24 }: { values: number[]; width?: number; height?: number }) {
  if (values.length === 0) return <span className="text-[11px] text-muted">—</span>;
  const n = values.length;
  const x = (i: number) => (n === 1 ? width / 2 : 2 + (i * (width - 4)) / (n - 1));
  const y = (v: number) => height - 3 - ((v - 1) / 4) * (height - 6);
  const d = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = values[values.length - 1];
  return (
    <svg width={width} height={height} aria-hidden="true" className="overflow-visible">
      <path d={d} fill="none" stroke="#a89f8d" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(n - 1)} cy={y(last)} r={2.2} fill="#1a4c3d" />
    </svg>
  );
}

const BAR_TONE = {
  graphite: "bg-graphite",
  amber: "bg-amber",
  pine: "bg-pine",
  band: "bg-ink",
} as const;

export function ScoreBar({
  score,
  tone = "band",
  className,
}: {
  score: number;
  tone?: keyof typeof BAR_TONE;
  className?: string;
}) {
  const fill =
    tone === "band" ? (score <= 2 ? "bg-rust" : score >= 4 ? "bg-pine" : "bg-ink") : BAR_TONE[tone];
  return (
    <span className={cn("inline-flex items-end gap-[3px]", className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "rounded-[1px]",
            i <= score ? fill : "bg-[#ded7c7]",
            i % 2 === 0 ? "h-[11px] w-[3px]" : "h-[8px] w-[3px]",
          )}
        />
      ))}
    </span>
  );
}
