"use client";

import { useEffect } from "react";
import { ArrowRight, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { postJSON } from "@/lib/api";
import { hoursThisWeek, liveReadiness, liveSkills, planWeekByDate, progressSummary } from "@/lib/progress";
import { useSkillSetu } from "@/lib/store";
import type { CoachInsight } from "@/lib/types";
import { useAICall } from "@/lib/use-ai-call";
import { caption, cardTitle } from "./NeedStep";

/** AI Coach card (dashboard). `fallback` is a locally computed nudge shown while loading or if the AI fails. */
export function CoachCard({ fallback }: { fallback: string }) {
  const profile = useSkillSetu((s) => s.profile);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const coachInsight = useSkillSetu((s) => s.coachInsight);
  const setCoachInsight = useSkillSetu((s) => s.setCoachInsight);

  const summary = progressSummary(roadmap, activity);
  const stale = !coachInsight || coachInsight.forTasksDone !== summary.tasksDone;

  const { loading, error, run } = useAICall(async () => {
    if (!profile || !roadmap) return;
    const matchingGap = gap && gap.role === roadmap.role ? gap : null;
    const skills = liveSkills(matchingGap, roadmap);
    const res = await postJSON<CoachInsight>("/api/insight", {
      profile,
      role: roadmap.role,
      progress: {
        percent: summary.percent,
        tasksDone: summary.tasksDone,
        tasksTotal: summary.tasksTotal,
        hoursDone: summary.hoursDone,
        hoursThisWeek: hoursThisWeek(roadmap, activity),
        currentWeek: summary.currentWeek,
        totalWeeks: summary.totalWeeks,
        planWeekByDate: planWeekByDate(activity, summary.totalWeeks),
        streakDays: summary.streakDays,
        readiness: liveReadiness(matchingGap, skills),
        startReadiness: matchingGap?.readinessScore ?? 0,
        skills: skills.map((s) => ({ skill: s.skill, current: s.current, required: s.required })),
        nextTasks: summary.nextTasks.map((t) => t.title),
        milestonesReached: summary.milestonesReached.map((m) => m.milestone),
      },
    });
    setCoachInsight(res, summary.tasksDone);
  }, false);

  // Auto-refresh 1.2 s after progress settles (debounced so rapid ticking makes one call, not many).
  const canFetch = !!profile && !!roadmap;
  useEffect(() => {
    if (!canFetch || !stale || loading || error) return;
    const t = setTimeout(() => void run(), coachInsight ? 1200 : 0);
    return () => clearTimeout(t);
  }, [canFetch, stale, loading, error, run, summary.tasksDone, coachInsight]);

  const text = loading ? (coachInsight?.insight ?? fallback) : error ? fallback : (coachInsight?.insight ?? fallback);

  return (
    <Card className="border-l-[3px] border-l-primary">
      <div className="flex items-start justify-between gap-3">
        <h2 className={`flex items-center gap-2 ${cardTitle}`}>
          <Sparkles size={18} strokeWidth={1.75} className="text-on-surface" />AI Coach
        </h2>
        {!loading && (stale || error) && (
          <Button variant="ghost" size="sm" onClick={run} icon={<RefreshCw size={18} strokeWidth={1.75} />}>
            {error ? "Retry" : "Refresh"}
          </Button>
        )}
      </div>

      {loading && !coachInsight ? (
        <div className="mt-3 space-y-2" aria-live="polite">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <p className={caption}>Looking at your progress…</p>
        </div>
      ) : (
        <>
          <p className={`mt-2 text-[15px] leading-[1.6] ${loading ? "text-muted" : ""}`}>
            {text}
          </p>
          {coachInsight && !error && (
            <p className="mt-3 flex items-start gap-2 rounded-[10px] bg-primary-soft px-3 py-2 text-[15px] leading-[1.5]">
              <ArrowRight size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              <span><span className="font-medium">Do this: </span>{coachInsight.suggestedAction}</span>
            </p>
          )}
          {loading && <p className={`mt-2 ${caption}`}>Updating with your latest progress…</p>}
          {error && !loading && <p className={`mt-2 ${caption}`}>The AI coach is unavailable right now, so this is a quick tip from your progress.</p>}
        </>
      )}
    </Card>
  );
}
