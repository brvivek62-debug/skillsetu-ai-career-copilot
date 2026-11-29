"use client";

import React, { useEffect, useState } from "react";

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "h-4 w-full" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-[10px] bg-[var(--subtle-bg)] border border-[var(--border)] ${className}`}
    />
  );
}

const DEFAULT_MESSAGES = [
  "Reading your profile…",
  "Mapping you to roles…",
  "Evaluating strengths and gaps…",
  "Building your personalised plan…",
];

export interface AILoadingStateProps {
  messages?: string[];
  title?: string;
  cards?: number;
}

export function AILoadingState({
  messages = DEFAULT_MESSAGES,
  title = "Analysing",
  cards = 3,
}: AILoadingStateProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % messages.length);
    }, 2000);
    return () => clearInterval(id);
  }, [messages]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)] animate-pulse shrink-0" />
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-[14px] font-medium text-[var(--ink)]">{title}</span>
          <span className="text-[14px] text-[var(--muted)]">{messages[index]}</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-12 w-12 rounded-full" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
