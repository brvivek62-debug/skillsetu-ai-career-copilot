"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Flame, ListChecks, Map as MapIcon, Sparkles, Target, Trophy } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Card } from "@/components/ui/Card";
import { AILoadingState } from "@/components/ui/Skeleton";
import { hoursThisWeek, liveReadiness, liveSkills, progressSummary } from "@/lib/progress";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import { caption, cardTitle, NeedStep, PageHeader, sectionTitle } from "../_brain/NeedStep";
import { SkillRadar } from "../_brain/SkillRadar";
import { TaskRow } from "../_brain/TaskRow";

function Stat({ icon: Icon, iconClass = "text-muted", label, children, foot }: {
  icon: typeof Clock; iconClass?: string; label: string; children: React.ReactNode; foot?: React.ReactNode;
}) {
  return (
    <Card padding="sm">
      <div className="flex items-center gap-2 text-sm font-medium text-muted">
        <Icon size={18} strokeWidth={1.75} className={iconClass} />{label}
      </div>
      <p className="mt-2 font-mono text-[40px] font-medium leading-none tracking-[-0.03em]">{children}</p>
      {foot && <p className={`mt-2 ${caption}`}>{foot}</p>}
    </Card>
  );
}

export default function DashboardPage() {
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const toggleTask = useSkillSetu((s) => s.toggleTask);

  if (!hydrated) return <AILoadingState title="Loading" messages={["Loading your progress…"]} />;
  if (!profile)
    return <NeedStep title="Welcome to SkillSetu" message="Build your profile to get career matches, a skill-gap report and a week-by-week roadmap." href="/onboarding" cta="Get started" />;
  if (!roadmap)
    return (
      <NeedStep
        title="No roadmap yet"
        message="Your dashboard tracks progress on your roadmap. Finish the journey to create one."
        href={gap ? "/roadmap" : "/careers"}
        cta={gap ? "Generate my roadmap" : "Continue my journey"}
      />
    );

  const summary = progressSummary(roadmap, activity);
  const matchingGap = gap && gap.role === roadmap.role ? gap : null;
  const skills = liveSkills(matchingGap, roadmap);
  const readiness = liveReadiness(matchingGap, skills);
  const gain = matchingGap ? readiness - matchingGap.readinessScore : 0;
  const weekHours = hoursThisWeek(roadmap, activity);
  const next = summary.nextTasks[0];
  const weakest = [...skills].sort((a, b) => (b.required - b.current) - (a.required - a.current))[0];
  const first = profile.name.split(" ")[0] || "there";

  const coach =
    summary.percent === 100
      ? `You've finished the whole plan, ${first}. Polish your project README and start applying for ${roadmap.role} internships.`
      : summary.tasksDone === 0
        ? `Start small: "${next?.title}" takes ${next?.estHours} h of your ${roadmap.hoursPerWeek} h this week.${weakest ? ` Your biggest gap is ${weakest.skill} — this plan tackles it first.` : ""}`
        : `${summary.tasksDone} ${summary.tasksDone === 1 ? "task" : "tasks"} done and readiness is up ${gain} points.${weakest ? ` ${weakest.skill} still has the most room to grow.` : ""} Next: "${next?.title}".`;

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Dashboard"
        title={`Hi ${first}, here's where you are`}
        subtitle={`Target: ${roadmap.role} · ${roadmap.totalWeeks}-week plan · ${roadmap.hoursPerWeek} h a week · now in week ${summary.currentWeek}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Target} label="Job readiness" foot={gain > 0 ? `+${gain} since your gap report` : `for ${roadmap.role}`}>
          <AnimatedNumber value={readiness} suffix="%" />
        </Stat>
        <Stat icon={ListChecks} label="Tasks done" foot={`${summary.percent}% of your roadmap`}>
          <AnimatedNumber value={summary.tasksDone} />
          <span className="text-[22px] text-muted">/{summary.tasksTotal}</span>
        </Stat>
        <Stat icon={Clock} label="Hours this week" foot={`of ${roadmap.hoursPerWeek} h planned`}>
          <AnimatedNumber value={weekHours} decimals={weekHours % 1 ? 1 : 0} />
          <span className="text-[22px] text-muted"> h</span>
        </Stat>
        <Stat icon={Flame} iconClass="text-warning" label="Streak" foot={summary.streakDays ? "days in a row" : "tick a task to start one"}>
          <AnimatedNumber value={summary.streakDays} />
          <span className="text-[22px] text-muted"> {summary.streakDays === 1 ? "day" : "days"}</span>
        </Stat>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className={sectionTitle}>Your skills, live</h2>
          <p className={`mt-1 ${caption}`}>Tick tasks and watch your skills grow toward what {roadmap.role} needs.</p>
          {skills.length ? (
            <SkillRadar showStart data={skills.map((s) => ({ skill: s.skill, current: s.current, required: s.required, start: s.baseLevel }))} />
          ) : (
            <p className="py-10 text-center text-[13px] text-muted">Run the skill-gap analysis to see your radar.</p>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className={sectionTitle}>Up next</h2>
            <Link href="/roadmap" className="inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline">
              <MapIcon size={18} strokeWidth={1.75} />Full roadmap
            </Link>
          </div>
          <div className="mt-4 space-y-2">
            {summary.nextTasks.length ? (
              summary.nextTasks.map((t) => (
                <motion.div key={t.id} layout transition={{ duration: 0.25, ease: "easeOut" }}>
                  <TaskRow task={t} week={t.week} onToggle={() => toggleTask(t.id)} />
                </motion.div>
              ))
            ) : (
              <p className="text-[15px] text-success">Every task is done. Great work.</p>
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-4 border-l-[3px] border-l-primary">
        <h2 className={`flex items-center gap-2 ${cardTitle}`}>
          <Sparkles size={18} strokeWidth={1.75} className="text-on-surface" />AI Coach
        </h2>
        <p className="mt-2 text-[15px] leading-[1.6]">{coach}</p>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className={cardTitle}>Milestones</h2>
          <ul className="mt-3 space-y-2">
            {roadmap.phases.map((p) => {
              const reached = summary.milestonesReached.some((m) => m.title === p.title);
              return (
                <li key={p.title} className={`flex items-start gap-2 text-[15px] leading-[1.5] ${reached ? "" : "text-muted"}`}>
                  <Trophy size={18} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${reached ? "text-success" : "text-muted"}`} />
                  <span>{p.milestone}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        {skills.length > 0 && (
          <Card>
            <h2 className={cardTitle}>Skill progress</h2>
            <div className="mt-3 space-y-3">
              {skills.map((s) => (
                <div key={s.skill}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span>{s.skill}</span>
                    <span className="font-mono text-[13px] text-muted">{s.current.toFixed(1)} / {s.required} · {s.tasksDone}/{s.tasksTotal} tasks</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-subtle-bg">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      animate={{ width: `${Math.min(100, (s.current / Math.max(s.required, 1)) * 100)}%` }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <Link href="/roadmap" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline">
              Keep going on your roadmap <ArrowRight size={18} strokeWidth={1.75} />
            </Link>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
