import React from "react";

export interface SliderProps {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  valueLabel?: string;
  minLabel?: string;
  maxLabel?: string;
  className?: string;
  id?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  valueLabel,
  minLabel,
  maxLabel,
  className = "",
  id,
}: SliderProps) {
  const inputId = id ?? (label ? `slider-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || valueLabel !== undefined) && (
        <div className="flex items-center justify-between text-[14px]">
          {label && (
            <label htmlFor={inputId} className="font-medium text-[var(--ink)]">
              {label}
            </label>
          )}
          <span className="font-mono-num text-[13px] font-medium text-[var(--secondary)]">
            {valueLabel ?? value}
          </span>
        </div>
      )}
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="skillsetu-slider w-full"
      />
      {(minLabel || maxLabel) && (
        <div className="flex justify-between text-[12px] text-[var(--muted)]">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}
