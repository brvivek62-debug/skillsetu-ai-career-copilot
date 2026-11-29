"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Info, LayoutDashboard, RefreshCw, SlidersHorizontal, Trophy, X } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { AILoadingState } from "@/components/ui/Skeleton";
import { postJSON } from "@/lib/api";
import { progressSummary } from "@/lib/progress";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { Roadmap } from "@/lib/types";
import { useAICall } from "@/lib/use-ai-call";
import { caption, HandNote, NeedStep, PageHeader, sectionTitle } from "../_brain/NeedStep";
import { ReplanDialog } from "../_brain/ReplanDialog";
import { TaskRow } from "../_brain/TaskRow";

const wk = (n: number) => String(n).padStart(2, "0");

export default function RoadmapPage() {
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const changeSummary = useSkillSetu((s) => s.lastChangeSummary);
  const setRoadmap = useSkillSetu((s) => s.setRoadmap);
  const toggleTask = useSkillSetu((s) => s.toggleTask);
  const dismissChangeSummary = useSkillSetu((s) => s.dismissChangeSummary);

  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [replanOpen, setReplanOpen] = useState(false);

  const needsRoadmap = hydrated && !!profile && !!gap && (!roadmap || roadmap.role !== gap.role);
  const { loading, error, run } = useAICall(async () => {
    if (!profile || !gap) return;
    setRoadmap(await postJSON<Roadmap>("/api/roadmap", { profile, gap }));
    setToggled({});
  }, needsRoadmap);

  if (!hydrated) return <AILoadingState title="Loading" messages={["Loading your plan…"]} />;
  if (!profile)
    return <NeedStep title="First, tell us about you" message="Your roadmap is built from your profile and skill gaps." href="/onboarding" cta="Build my profile" />;
  if (!gap)
    return <NeedStep title="Find your skill gaps first" message="Your roadmap targets the gaps between your skills and your chosen role." href="/gaps" cta="See my skill gaps" />;

  const ready = roadmap && roadmap.role === gap.role && !loading;
  const summary = progressSummary(ready ? roadmap : null, activity);
  const firstOpenId = summary.nextTasks[0]?.id;

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Step 05 / 05 · Roadmap"
        title={`Your ${ready ? roadmap.totalWeeks : profile.timelineWeeks}-week plan to ${gap.role}`}
        subtitle={`${ready ? roadmap.hoursPerWeek : profile.hoursPerWeek} hours a week. Most of your time goes to your biggest gap: ${gap.keyGap}.`}
        actions={
          ready && (
            <>
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3 text-sm font-medium transition-colors duration-[250ms] hover:bg-subtle-bg"
              >
                <LayoutDashboard size={18} strokeWidth={1.75} />Dashboard
              </Link>
              {summary.tasksDone < summary.tasksTotal && (
                <Button variant="secondary" size="sm" onClick={() => setReplanOpen(true)} icon={<SlidersHorizontal size={18} strokeWidth={1.75} />}>
                  I&apos;m behind / ahead — re-plan
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setConfirmRegen(true)} icon={<RefreshCw size={18} strokeWidth={1.75} />}>Regenerate</Button>
            </>
          )
        }
      />

      {error && !loading ? (
        <ErrorState title="We couldn't build your roadmap" message={error} onRetry={run} />
      ) : !ready ? (
        <AILoadingState cards={2} messages={["Reading your gap report…", `Fitting it into ${profile.hoursPerWeek} hours a week…`, "Splitting it into weeks…"]} />
      ) : (
        <>
          <AnimatePresence>
            {changeSummary && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="mb-4 flex items-start gap-3 rounded-[10px] border border-border bg-primary-soft px-4 py-3 text-[15px]"
              >
                <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-secondary" />
                <p className="flex-1"><span className="font-medium">Plan updated: </span>{changeSummary}</p>
                <button type="button" onClick={dismissChangeSummary} aria-label="Dismiss" className="text-muted hover:text-on-surface cursor-pointer">
                  <X size={18} strokeWidth={1.75} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <Card padding="sm" className="mb-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium"><span className="font-mono">{summary.percent}%</span> complete</span>
              <span className="font-mono text-[13px] text-muted">
                {summary.tasksDone}/{summary.tasksTotal} tasks · {summary.hoursDone}/{summary.hoursTotal} h · WK {wk(summary.currentWeek)} of {wk(summary.totalWeeks)}
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-subtle-bg">
              <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${summary.percent}%` }} transition={{ duration: 0.25, ease: "easeOut" }} />
            </div>
          </Card>

          <ol className="relative space-y-6 border-l border-border pl-6 sm:pl-8">
            {roadmap.phases.map((phase, pi) => {
              const tasks = phase.weeks.flatMap((w) => w.tasks);
              const done = tasks.filter((t) => t.done).length;
              const complete = !phase.carriedForward && tasks.length > 0 && done === tasks.length;
              return (
                <motion.li
                  key={`${phase.title}-${pi}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: pi * 0.04, duration: 0.25, ease: "easeOut" }}
                  className="relative"
                >
                  <span
                    className={`absolute top-6 h-3 w-3 rounded-full border-2 -left-[30.5px] sm:-left-[38.5px] ${complete ? "border-success bg-success" : "border-secondary bg-surface"}`}
                  />
                  <Card>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-mono text-[13px] text-muted">PHASE {pi + 1} · WK {wk(phase.weekStart)}–{wk(phase.weekEnd)}</p>
                        <h2 className={`mt-1 ${sectionTitle}`}>{phase.title}</h2>
                        <p className={`mt-1 ${caption}`}>{phase.focus}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[13px] text-muted">{done}/{tasks.length} done</span>
                    </div>
                    <div className="mt-3">
                      <Badge variant={complete ? "success" : "muted"}>
                        <Trophy size={14} strokeWidth={1.75} />
                        {complete ? "Milestone reached: " : phase.carriedForward ? "Moved forward: " : "Milestone: "}
                        {phase.milestone}
                      </Badge>
                    </div>
                    <div className="mt-4 space-y-2">
                      {phase.weeks.map((w) => {
                        const open = toggled[w.week] ?? w.week === summary.currentWeek;
                        const wDone = w.tasks.filter((t) => t.done).length;
                        const hours = w.tasks.reduce((s, t) => s + t.estHours, 0);
                        return (
                          <div key={w.week} className="rounded-[10px] border border-border">
                            <button
                              type="button"
                              onClick={() => setToggled((s) => ({ ...s, [w.week]: !open }))}
                              aria-expanded={open}
                              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-left transition-colors duration-[250ms] hover:bg-subtle-bg cursor-pointer"
                            >
                              <span className="font-mono text-[13px] text-muted">WK {wk(w.week)}</span>
                              <span className="flex-1 text-[15px] font-medium">{w.theme}</span>
                              <span className="hidden font-mono text-[13px] text-muted sm:inline">{hours} h · {wDone}/{w.tasks.length}</span>
                              <ChevronDown size={18} strokeWidth={1.75} className={`text-muted transition-transform duration-[250ms] ${open ? "rotate-180" : ""}`} />
                            </button>
                            <AnimatePresence initial={false}>
                              {open && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.25, ease: "easeOut" }}
                                  className="overflow-hidden"
                                >
                                  <div className="space-y-2 px-3 pb-3">
                                    {w.tasks.map((t) => (
                                      <TaskRow
                                        key={t.id}
                                        task={t}
                                        onToggle={() => toggleTask(t.id)}
                                        note={t.id === firstOpenId ? <HandNote className="text-[20px]">← start here</HandNote> : undefined}
                                      />
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </motion.li>
              );
            })}
          </ol>
        </>
      )}

      {replanOpen && <ReplanDialog onClose={() => setReplanOpen(false)} />}

      <Dialog open={confirmRegen} onClose={() => setConfirmRegen(false)} title="Regenerate your roadmap?" description="You'll get a fresh plan from your gap report. Ticked tasks will be cleared.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmRegen(false)}>Cancel</Button>
          <Button onClick={() => { setConfirmRegen(false); void run(); }} icon={<RefreshCw size={18} strokeWidth={1.75} />}>Regenerate</Button>
        </div>
      </Dialog>
    </PageTransition>
  );
}
