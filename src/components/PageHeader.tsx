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
    <header className="mb-8 border-b border-line pb-7">
      <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-7 bg-line-strong" />
            <span className="kicker">{kicker}</span>
          </div>
          <h1 className="display mt-3">{title}</h1>
          {description && (
            <p className="mt-2.5 max-w-[64ch] text-[13px] leading-[1.65] text-muted">{description}</p>
          )}
        </div>
        {actions && <div className={cn("flex shrink-0 flex-wrap items-center gap-2 pt-1")}>{actions}</div>}
      </div>
      {meta && <div className="mt-5">{meta}</div>}
    </header>
  );
}
