import React from "react";

export type CardVariant = "default" | "elevated" | "interactive" | "accent";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
}

const variantClasses: Record<CardVariant, string> = {
  default: "bg-[var(--surface)] border-[var(--border)]",
  elevated: "bg-[var(--surface)] border-[var(--border)] shadow-nudge",
  interactive:
    "bg-[var(--surface)] border-[var(--border)] transition-all duration-200 ease hover:shadow-nudge hover:border-[#CFD2D6]",
  accent: "bg-[var(--surface)] border-[var(--border)] border-l-[3px] border-l-[var(--primary)]",
};

const paddingClasses = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  variant = "default",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[10px] border ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
