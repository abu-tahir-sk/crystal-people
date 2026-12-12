import { cn } from "@/lib/cn";

export interface TrendPoint {
  label: string;
  output: number;
  attendance: number;
  teamwork: number;
}

const SERIES = [
  { key: "output" as const, label: "Output", color: "#1a1915", dash: "" },
  { key: "attendance" as const, label: "Attendance", color: "#1c4639", dash: "4 3" },
  { key: "teamwork" as const, label: "Teamwork", color: "#9e5d29", dash: "" },
];

const W = 660;
const H = 208;
const PAD = { left: 24, right: 14, top: 14, bottom: 28 };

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

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Score trend across ${points.map((p) => p.label).join(", ")}`}
      >
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(v)}
              y2={y(v)}
              stroke="#e1dbce"
              strokeWidth={v === 3 ? 1 : 0.6}
              strokeDasharray={v === 3 ? "0" : "2 4"}
            />
            <text x={PAD.left - 8} y={y(v) + 3} textAnchor="end" fontSize="10.5" fill="#8b8578" fontFamily="var(--font-mono)">
              {v}
            </text>
          </g>
        ))}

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
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={series.dash}
                opacity={series.key === "output" ? 0.9 : 1}
              />
              {points.map((p, i) => (
                <circle
                  key={p.label + i}
                  cx={x(i)}
                  cy={y(p[series.key])}
                  r={2.2}
                  fill="#fcfbf7"
                  stroke={series.color}
                  strokeWidth={1.4}
                />
              ))}
            </g>
          );
        })}

        {points.map((p, i) => (
          <text
            key={p.label}
            x={x(i)}
            y={H - 8}
            textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
            fontSize="10"
            fill="#8b8578"
            fontFamily="var(--font-mono)"
            letterSpacing="0.04em"
          >
            {p.label.toUpperCase()}
          </text>
        ))}
      </svg>

      {!compact && (
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1">
          {SERIES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[10.5px] text-muted">
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-3.5"
                style={{
                  backgroundColor: s.color,
                  backgroundImage:
                    s.dash === "4 3"
                      ? `repeating-linear-gradient(90deg, ${s.color} 0 4px, transparent 4px 7px)`
                      : undefined,
                }}
              />
              {s.label}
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
      <path d={d} fill="none" stroke="#7b7568" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(n - 1)} cy={y(last)} r={2} fill="#1c4639" />
    </svg>
  );
}

export function ScoreBar({ score, className }: { score: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[3px]", className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "h-[10px] w-[3px] rounded-[1px]",
            i <= score ? (score <= 2 ? "bg-rust" : score >= 4 ? "bg-pine" : "bg-ink") : "bg-[#ded7c8]",
          )}
        />
      ))}
    </span>
  );
}
