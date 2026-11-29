"use client";

import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { projectReadyDate } from "@/lib/progress";
import { useSkillSetu } from "@/lib/store";
import { Card } from "./Card";
import { Slider } from "./Slider";

export function WhatIfCard({ className = "" }: { className?: string }) {
  const roadmap = useSkillSetu((s) => s.roadmap);
  const profile = useSkillSetu((s) => s.profile);
  const defaultHours = roadmap?.hoursPerWeek ?? profile?.hoursPerWeek ?? 10;

  const [hoursPerWeek, setHoursPerWeek] = useState<number>(defaultHours);

  if (!roadmap) return null;

  const estimate = projectReadyDate(roadmap, hoursPerWeek);
  const formattedDate = new Date(`${estimate.readyDate}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Card className={`space-y-4 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-[16px] font-semibold text-on-surface">What if?</h3>
          <p className="text-[13px] text-muted">
            Adjust your weekly study pace to see when you&apos;ll finish your remaining{" "}
            <span className="font-mono text-on-surface">{estimate.remainingHours}h</span>.
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-subtle-bg border border-border text-ink">
          <Calendar className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </div>
      </div>

      <Slider
        label="Weekly hours"
        min={2}
        max={30}
        step={1}
        value={hoursPerWeek}
        valueLabel={`${hoursPerWeek} hrs/wk`}
        minLabel="2 hrs"
        maxLabel="30 hrs"
        onChange={setHoursPerWeek}
      />

      <div className="flex items-center justify-between rounded-[10px] border border-border bg-subtle-bg px-4 py-3">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-wider text-muted">
            Job-ready by
          </p>
          <p className="text-[12px] text-muted">
            {estimate.weeksNeeded} {estimate.weeksNeeded === 1 ? "week" : "weeks"} remaining
          </p>
        </div>
        <span className="font-mono text-[22px] font-medium text-on-surface">
          {formattedDate}
        </span>
      </div>
    </Card>
  );
}

