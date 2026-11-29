"use client";

import React from "react";
import { AlertCircle, PlayCircle, RefreshCw } from "lucide-react";
import { useSkillSetu } from "@/lib/store";
import { Button } from "./Button";
import { Card } from "./Card";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onUseDemo?: () => void;
  retrying?: boolean;
}

export function ErrorState({
  title = "Couldn't load this step",
  message,
  onRetry,
  onUseDemo,
  retrying = false,
}: ErrorStateProps) {
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const handleDemo = () => {
    if (onUseDemo) {
      onUseDemo();
    } else {
      loadDemo();
    }
  };

  return (
    <Card className="border-[#F5C2C2] bg-[var(--surface)]">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[var(--danger-bg)] text-[var(--danger)]">
          <AlertCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-[16px] font-semibold text-[var(--ink)]">{title}</h3>
          <p className="text-[14px] text-[var(--muted)]">{message}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onRetry && (
            <Button
              variant="primary"
              size="sm"
              loading={retrying}
              onClick={onRetry}
              icon={<RefreshCw className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            >
              Retry
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDemo}
            icon={<PlayCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          >
            Use demo data
          </Button>
        </div>
      </div>
    </Card>
  );
}
