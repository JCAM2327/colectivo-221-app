import type { ReactNode } from "react";

export function SectionHead({
  eyebrow,
  title,
  lead,
  titleId,
  className = "",
}: {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  titleId?: string;
  className?: string;
}) {
  return (
    <div className={`max-w-[680px] ${className}`}>
      <span className="inline-flex items-center gap-2 text-[0.76rem] font-bold uppercase tracking-[0.12em] text-accent before:h-[2px] before:w-[22px] before:rounded-full before:bg-current before:content-['']">
        {eyebrow}
      </span>
      <h2 id={titleId} className="mt-3.5 text-balance text-[clamp(1.9rem,3.8vw,2.7rem)] font-bold leading-[1.12] tracking-[-0.02em] text-ink">{title}</h2>
      {lead ? <p className="mt-3.5 text-pretty text-[1.02rem] leading-relaxed text-muted">{lead}</p> : null}
    </div>
  );
}
