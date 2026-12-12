import { cn } from "@/lib/cn";

export function PageHeader({
  kicker,
  title,
  description,
  actions,
  meta,
}: {
  kicker: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-line pb-6">
      <div className="min-w-0">
        <div className="kicker">{kicker}</div>
        <h1 className="mt-2 font-serif text-[31px] leading-[1.05] tracking-[-0.01em] text-ink">{title}</h1>
        {description && (
          <p className="mt-2 max-w-[62ch] text-[12.5px] leading-relaxed text-muted">{description}</p>
        )}
        {meta && <div className="mt-3">{meta}</div>}
      </div>
      {actions && <div className={cn("flex shrink-0 items-center gap-2")}>{actions}</div>}
    </header>
  );
}
