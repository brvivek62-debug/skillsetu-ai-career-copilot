"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { useHasHydrated, useSkillSetu } from "@/lib/store";

const STEPS = [
  { key: "profile", label: "Profile", href: "/onboarding" },
  { key: "careers", label: "Careers", href: "/careers" },
  { key: "assess", label: "Assess", href: "/assess" },
  { key: "gaps", label: "Gaps", href: "/gaps" },
  { key: "roadmap", label: "Roadmap", href: "/roadmap" },
] as const;

export function JourneyStepper() {
  const pathname = usePathname();
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);

  if (pathname === "/" || pathname === "/onboarding") return null;

  const completed: Record<(typeof STEPS)[number]["key"], boolean> = hydrated
    ? {
        profile: Boolean(profile),
        careers: Boolean(selectedRole),
        assess: Object.keys(verifiedSkills).length > 0 || Boolean(gap),
        gaps: Boolean(gap),
        roadmap: Boolean(roadmap),
      }
    : {
        profile: false,
        careers: false,
        assess: false,
        gaps: false,
        roadmap: false,
      };

  return (
    <div className="mb-6 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <ol className="flex items-center justify-between gap-2 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const isCurrent = pathname === step.href || pathname.startsWith(`${step.href}/`);
          const isDone = completed[step.key];

          return (
            <React.Fragment key={step.key}>
              <li className="shrink-0">
                <Link
                  href={step.href}
                  className={`flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-medium transition-colors ${
                    isCurrent
                      ? "bg-[var(--primary-soft)] text-[var(--ink)]"
                      : isDone
                        ? "text-[var(--success)] hover:bg-[var(--subtle-bg)]"
                        : "text-[var(--muted)] hover:bg-[var(--subtle-bg)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-num text-[11px] font-medium ${
                      isDone
                        ? "bg-[var(--success-bg)] text-[var(--success)]"
                        : isCurrent
                          ? "bg-[var(--primary)] text-[var(--ink)]"
                          : "bg-[var(--subtle-bg)] text-[var(--muted)] border border-[var(--border)]"
                    }`}
                  >
                    {isDone ? <Check className="h-3 w-3" strokeWidth={2} /> : `0${idx + 1}`}
                  </span>
                  <span>{step.label}</span>
                </Link>
              </li>
              {idx < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`h-px flex-1 min-w-4 ${
                    isDone ? "bg-[#C5EBD3]" : "bg-[var(--border)]"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </div>
  );
}
