import React from "react";
import { X } from "lucide-react";

export interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
}

export function Chip({
  label,
  selected = false,
  onClick,
  onRemove,
  disabled = false,
  className = "",
}: ChipProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[14px] font-medium transition-colors duration-200 ease ${onClick ? "cursor-pointer" : "cursor-default"} disabled:opacity-45 disabled:cursor-not-allowed ${
        selected
          ? "bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--ink)]"
          : "bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:bg-[var(--subtle-bg)] hover:text-[var(--ink)]"
      } ${className}`}
    >
      <span>{label}</span>
      {onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label={`Remove ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation();
              e.preventDefault();
              onRemove();
            }
          }}
          className="rounded-full p-0.5 hover:bg-[var(--subtle-bg)] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </span>
      )}
    </button>
  );
}
