import { cn } from "@/lib/cn";
import { initials } from "@/lib/rubric";

const TINTS = [
  { bg: "#e7ede5", fg: "#2c5545" },
  { bg: "#f5e9dc", fg: "#8a5222" },
  { bg: "#ece5dd", fg: "#6b4b33" },
  { bg: "#e8e8e0", fg: "#4f5245" },
  { bg: "#f2e4e0", fg: "#8a4436" },
  { bg: "#e3e9e9", fg: "#3c5957" },
];

export function Avatar({
  name,
  id,
  size = 32,
  square = true,
}: {
  name: string;
  id: string;
  size?: number;
  square?: boolean;
}) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const tint = TINTS[hash % TINTS.length];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-mono text-[10.5px] font-medium tracking-[0.04em]",
        square ? "rounded-[5px]" : "rounded-full",
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: tint.bg,
        color: tint.fg,
        fontSize: Math.max(9, Math.round(size * 0.33)),
      }}
    >
      {initials(name)}
    </span>
  );
}
