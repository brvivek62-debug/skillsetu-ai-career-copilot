"use client";

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useSkillSetu } from "@/lib/store";

/** Shown when a page's prerequisite (profile / role / gap / roadmap) is missing. */
export function NeedStep({ title, message, href, cta }: { title: string; message: string; href: string; cta: string }) {
  const loadDemo = useSkillSetu((s) => s.loadDemo);
  return (
    <Card padding="lg" className="mx-auto max-w-[560px] text-center">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-[10px] bg-subtle-bg text-muted">
        <Compass size={18} strokeWidth={1.75} />
      </div>
      <h2 className="text-[22px] font-medium leading-[1.2] tracking-[-0.02em]">{title}</h2>
      <p className="mt-2 text-[15px] leading-[1.6] text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href={href}
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-[18px] text-sm font-medium text-on-surface transition-colors duration-[250ms] hover:bg-primary/85"
        >
          {cta} <ArrowRight size={18} strokeWidth={1.75} />
        </Link>
        <Button variant="secondary" onClick={loadDemo}>Try with a demo student</Button>
      </div>
    </Card>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: {
  eyebrow?: string; title: string; subtitle?: React.ReactNode; actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="font-mono text-[13px] uppercase tracking-wide text-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-[28px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-[1.6] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Hand-written accent (Just Me Again Down Here). Max one per screen. */
export function HandNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`font-hand text-[22px] leading-none text-secondary ${className}`}>{children}</span>;
}

/** Section / card titles from the DESIGN.md type scale. */
export const sectionTitle = "text-[22px] font-medium leading-[1.2] tracking-[-0.02em]";
export const cardTitle = "text-base font-semibold";
export const caption = "text-[13px] text-muted";
