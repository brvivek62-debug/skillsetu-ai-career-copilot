import React from "react";

export type BadgeVariant = "default" | "accent" | "success" | "warning" | "danger" | "muted";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-[var(--subtle-bg)] text-[var(--ink)] border-[var(--border)]",
  accent: "bg-[var(--primary-soft)] text-[var(--secondary)] border-[#BEEBFB]",
  success: "bg-[var(--success-bg)] text-[var(--success)] border-[#C5EBD3]",
  warning: "bg-[var(--warning-bg)] text-[var(--warning)] border-[#FBE2B4]",
  danger: "bg-[var(--danger-bg)] text-[var(--danger)] border-[#F7CACA]",
  muted: "bg-[var(--subtle-bg)] text-[var(--muted)] border-[var(--border)]",
};

export function Badge({ variant = "default", className = "", children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
