import Link from "next/link";
import { cn } from "@/lib/cn";

export function CrystalMark({ size = 22, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  const stroke = tone === "light" ? "#ece7da" : "#1c4639";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.6 20.4 7.5v9L12 21.4 3.6 16.5v-9L12 2.6Z"
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M12 2.6v18.8M3.6 7.5 12 12.4l8.4-4.9" stroke={stroke} strokeWidth="1.1" strokeLinejoin="round" opacity="0.42" />
    </svg>
  );
}

export function Wordmark({
  tone = "dark",
  href = "/",
  compact = false,
}: {
  tone?: "dark" | "light";
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 outline-none",
        tone === "light" ? "text-[#f0ebde]" : "text-ink",
      )}
    >
      <CrystalMark size={compact ? 18 : 21} tone={tone} />
      <span className="flex items-baseline gap-2">
        <span className="font-serif text-[21px] leading-none tracking-[-0.01em]">Crystal</span>
        {!compact && (
          <span
            className={cn(
              "font-mono text-[9px] uppercase tracking-[0.22em]",
              tone === "light" ? "text-[#a9bcae]" : "text-muted",
            )}
          >
            People
          </span>
        )}
      </span>
    </Link>
  );
}
