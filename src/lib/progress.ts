// Pure progress / readiness / streak calculations (safe on client and server).
import type { ActivityEvent, GapReport, Level, Roadmap, Task } from "./types";

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Loose skill-name match: "pandas" ~ "Data Analysis (pandas)", "ML Fundamentals" ~ "ml fundamentals". */
export function skillMatches(a: string, b: string): boolean {
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

export function allTasks(roadmap: Roadmap | null): (Task & { week: number })[] {
  if (!roadmap) return [];
  return roadmap.phases.flatMap((p) => p.weeks.flatMap((w) => w.tasks.map((t) => ({ ...t, week: w.week }))));
}

/**
 * Make an AI roadmap safe to use: sort phases/weeks, assign stable unique task ids,
 * and scale task hours so no week exceeds hoursPerWeek.
 * `doneIds` preserves completed tasks across a re-plan.
 */
export function normalizeRoadmap(
  roadmap: Roadmap,
  hoursPerWeek: number,
  opts: { doneIds?: Set<string> } = {},
): Roadmap {
  const seen = new Set<string>();
  const phases = [...roadmap.phases]
    .sort((a, b) => a.weekStart - b.weekStart)
    .map((p) => ({
      ...p,
      weeks: [...p.weeks]
        .sort((a, b) => a.week - b.week)
        .map((w) => {
          const total = w.tasks.reduce((s, t) => s + t.estHours, 0);
          const scale = total > hoursPerWeek ? hoursPerWeek / total : 1;
          const tasks = w.tasks.map((t, i) => {
            let id = t.id && !seen.has(t.id) ? t.id : `w${w.week}-t${i + 1}`;
            while (seen.has(id)) id = `${id}x`;
            seen.add(id);
            const done = opts.doneIds ? opts.doneIds.has(id) : false;
            // Floor to 0.5h steps so the scaled week stays within the budget.
            const estHours = scale < 1 ? Math.max(0.5, Math.floor(t.estHours * scale * 2) / 2) : t.estHours;
            return { ...t, id, estHours, done };
          });
          return { ...w, tasks };
        }),
    }));
  const lastWeek = Math.max(...phases.flatMap((p) => p.weeks.map((w) => w.week)), 1);
  return { ...roadmap, hoursPerWeek, totalWeeks: Math.max(roadmap.totalWeeks, lastWeek), phases };
}

export type ProgressSummary = {
  percent: number; // 0–100
  tasksDone: number;
  tasksTotal: number;
  hoursDone: number;
  hoursTotal: number;
  currentWeek: number;
  totalWeeks: number;
  streakDays: number;
  milestonesReached: { title: string; milestone: string }[];
  nextTasks: (Task & { week: number })[];
};

export function progressSummary(roadmap: Roadmap | null, activity: ActivityEvent[], now = new Date()): ProgressSummary {
  const tasks = allTasks(roadmap);
  const done = tasks.filter((t) => t.done);
  const open = tasks.filter((t) => !t.done);
  const hoursTotal = tasks.reduce((s, t) => s + t.estHours, 0);
  const hoursDone = done.reduce((s, t) => s + t.estHours, 0);
  const totalWeeks = roadmap?.totalWeeks ?? 0;
  const currentWeek = open[0]?.week ?? totalWeeks;
  const milestonesReached =
    roadmap?.phases
      .filter((p) => p.weeks.every((w) => w.tasks.every((t) => t.done)))
      .map((p) => ({ title: p.title, milestone: p.milestone })) ?? [];
  return {
    percent: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0,
    tasksDone: done.length,
    tasksTotal: tasks.length,
    hoursDone: Math.round(hoursDone * 10) / 10,
    hoursTotal: Math.round(hoursTotal * 10) / 10,
    currentWeek,
    totalWeeks,
    streakDays: streakDays(activity, now),
    milestonesReached,
    nextTasks: open.slice(0, 3),
  };
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Consecutive days (ending today, or yesterday if nothing yet today) with any activity. */
export function streakDays(activity: ActivityEvent[], now = new Date()): number {
  const days = new Set(activity.map((e) => dayKey(new Date(e.at))));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export type LiveSkill = {
  skill: string;
  baseLevel: Level;
  current: number; // fractional 0–5, rises as tasks are completed
  required: Level;
  tasksDone: number;
  tasksTotal: number;
};

/**
 * Live skill levels: each gap skill moves from its starting level toward the required
 * level in proportion to the roadmap tasks for that skill that are done.
 */
export function liveSkills(gap: GapReport | null, roadmap: Roadmap | null): LiveSkill[] {
  if (!gap) return [];
  const tasks = allTasks(roadmap);
  return gap.gaps.map((g) => {
    const mine = tasks.filter((t) => skillMatches(t.skill, g.skill));
    const doneCount = mine.filter((t) => t.done).length;
    const frac = mine.length ? doneCount / mine.length : 0;
    const lift = Math.max(0, g.requiredLevel - g.currentLevel) * frac;
    return {
      skill: g.skill,
      baseLevel: g.currentLevel,
      current: Math.round((g.currentLevel + lift) * 10) / 10,
      required: g.requiredLevel,
      tasksDone: doneCount,
      tasksTotal: mine.length,
    };
  });
}

/** Starts at the AI's readinessScore and rises toward 100 as gap skills close. */
export function liveReadiness(gap: GapReport | null, skills: LiveSkill[]): number {
  if (!gap) return 0;
  const gaps = skills.filter((s) => s.required > s.baseLevel);
  if (!gaps.length) return gap.readinessScore;
  const closed =
    gaps.reduce((s, g) => s + (g.current - g.baseLevel) / (g.required - g.baseLevel), 0) / gaps.length;
  return Math.round(gap.readinessScore + (100 - gap.readinessScore) * closed);
}

/** Merge verified quiz levels over self-ratings (verified wins). */
export function effectiveSkills(
  selfSkills: { name: string; selfLevel: Level }[],
  verified: Record<string, Level>,
): { name: string; selfLevel: Level; verifiedLevel?: Level }[] {
  const out = selfSkills.map((s) => {
    const key = Object.keys(verified).find((k) => skillMatches(k, s.name));
    return key !== undefined ? { ...s, verifiedLevel: verified[key] } : { ...s };
  });
  for (const [name, lvl] of Object.entries(verified)) {
    if (!out.some((s) => skillMatches(s.name, name))) out.push({ name, selfLevel: 0, verifiedLevel: lvl });
  }
  return out;
}

/** Hours of currently-done tasks that were ticked in the last 7 days. */
export function hoursThisWeek(roadmap: Roadmap | null, activity: ActivityEvent[], now = new Date()): number {
  const since = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const lastDoneAt = new Map<string, number>();
  for (const e of activity) {
    if (e.kind === "task_done" && e.detail) lastDoneAt.set(e.detail, new Date(e.at).getTime());
  }
  const hours = allTasks(roadmap)
    .filter((t) => t.done && (lastDoneAt.get(t.id) ?? 0) >= since)
    .reduce((s, t) => s + t.estHours, 0);
  return Math.round(hours * 10) / 10;
}
