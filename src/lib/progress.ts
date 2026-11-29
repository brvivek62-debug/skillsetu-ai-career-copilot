// Pure progress / readiness / streak calculations (safe on client and server).
import type { ActivityEvent, GapReport, Level, ReadyEstimate, Roadmap, RoadmapPhase, RoadmapWeek, Task } from "./types";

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
 * and scale open-task hours so no week exceeds hoursPerWeek.
 * Tasks whose id is in `doneIds` keep their id, hours and done flag (used by re-plan);
 * the remaining open tasks share whatever hours are left in that week.
 */
export function normalizeRoadmap(
  roadmap: Roadmap,
  hoursPerWeek: number,
  opts: { doneIds?: Set<string> } = {},
): Roadmap {
  const doneIds = opts.doneIds ?? new Set<string>();
  const seen = new Set<string>();
  const phases = [...roadmap.phases]
    .sort((a, b) => a.weekStart - b.weekStart)
    .map((p) => ({
      ...p,
      // The UI numbers phases itself; drop "Phase 2:" / "Phase 2 -" prefixes the model adds.
      title: p.title.replace(/^\s*phase\s*\d+\s*[:.\-–—]\s*/i, "") || p.title,
      weeks: [...p.weeks]
        .sort((a, b) => a.week - b.week)
        .map((w) => {
          const isDone = (t: Task) => !!t.id && doneIds.has(t.id);
          const doneHours = w.tasks.filter(isDone).reduce((s, t) => s + t.estHours, 0);
          const openTotal = w.tasks.filter((t) => !isDone(t)).reduce((s, t) => s + t.estHours, 0);
          const budget = Math.max(0, hoursPerWeek - doneHours);
          const scale = openTotal > budget ? budget / Math.max(openTotal, 0.5) : 1;
          const tasks = w.tasks.map((t, i) => {
            if (isDone(t)) {
              seen.add(t.id);
              return { ...t, done: true };
            }
            let id = t.id && !seen.has(t.id) && !doneIds.has(t.id) ? t.id : `w${w.week}-t${i + 1}`;
            while (seen.has(id) || doneIds.has(id)) id = `${id}x`;
            seen.add(id);
            // Floor to 0.5h steps so the scaled week stays within the budget.
            const estHours = scale < 1 ? Math.max(0.5, Math.floor(t.estHours * scale * 2) / 2) : t.estHours;
            return { ...t, id, estHours, done: false };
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
      .filter((p) => !p.carriedForward && p.weeks.every((w) => w.tasks.every((t) => t.done)))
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

/**
 * Merge an AI re-plan into the old roadmap:
 * - weeks before `currentWeek` keep only their completed tasks (unfinished ones were handed to the AI to carry forward);
 * - weeks from `currentWeek` come from the AI, with any already-completed tasks of that week kept on top;
 * - new task ids are prefixed so they never collide with completed ones; hours are re-fitted per week.
 */
export function mergeReplan(
  old: Roadmap,
  aiPhases: RoadmapPhase[],
  currentWeek: number,
  doneIds: Set<string>,
  hoursPerWeek: number,
  idPrefix: string,
): Roadmap {
  const totalWeeks = old.totalWeeks;
  const doneByWeek = new Map<number, Task[]>();
  for (const w of old.phases.flatMap((p) => p.weeks)) {
    const done = w.tasks.filter((t) => doneIds.has(t.id)).map((t) => ({ ...t, done: true }));
    if (done.length) doneByWeek.set(w.week, [...(doneByWeek.get(w.week) ?? []), ...done]);
  }

  const kept: RoadmapPhase[] = old.phases
    .map((p) => ({
      ...p,
      carriedForward: p.carriedForward || p.weeks.some((w) => w.tasks.some((t) => !doneIds.has(t.id))),
      weekEnd: Math.min(p.weekEnd, currentWeek - 1),
      weeks: p.weeks
        .filter((w) => w.week < currentWeek)
        .map((w) => ({ ...w, tasks: doneByWeek.get(w.week) ?? [] }))
        .filter((w) => w.tasks.length > 0),
    }))
    .filter((p) => p.weeks.length > 0);

  const fresh: RoadmapPhase[] = aiPhases
    .map((p) => ({
      ...p,
      weekStart: Math.max(p.weekStart, currentWeek),
      weekEnd: Math.min(p.weekEnd, totalWeeks),
      weeks: p.weeks
        .filter((w) => w.week >= currentWeek && w.week <= totalWeeks)
        .map((w): RoadmapWeek => ({
          ...w,
          tasks: [
            ...(doneByWeek.get(w.week) ?? []),
            ...w.tasks.map((t, i) => ({ ...t, id: `${idPrefix}-w${w.week}-t${i + 1}`, done: false })),
          ],
        })),
    }))
    .filter((p) => p.weeks.length > 0);

  // Completed tasks in future weeks the AI didn't mention: keep them in a matching (or the last) phase.
  for (const [week, tasks] of doneByWeek) {
    if (week < currentWeek || fresh.some((p) => p.weeks.some((w) => w.week === week))) continue;
    const target = fresh.find((p) => week >= p.weekStart && week <= p.weekEnd) ?? fresh[fresh.length - 1];
    if (target) target.weeks.push({ week, theme: "Completed early", tasks });
  }

  return normalizeRoadmap({ ...old, phases: [...kept, ...fresh] }, hoursPerWeek, { doneIds });
}

/** Which plan week the student "should" be in by calendar, from when the current roadmap was created. */
export function planWeekByDate(activity: ActivityEvent[], totalWeeks: number, now = new Date()): number | null {
  const start = [...activity].reverse().find((e) => e.kind === "roadmap_generated" || e.kind === "demo_loaded");
  if (!start) return null;
  const days = Math.floor((now.getTime() - new Date(start.at).getTime()) / 86_400_000);
  return Math.min(totalWeeks, Math.max(1, Math.floor(days / 7) + 1));
}

/**
 * Insert extra tasks (JD-match, projects) into the roadmap: into the current week (first week with open
 * tasks) if they fit its hour budget, otherwise into the next week (or the last week if there is none).
 * Ids are made unique and tasks start not-done. Returns the new roadmap and the week used.
 */
export function insertTasks(roadmap: Roadmap, tasks: Task[]): { roadmap: Roadmap; week: number } | null {
  const weeks = roadmap.phases.flatMap((p) => p.weeks).sort((a, b) => a.week - b.week);
  if (weeks.length === 0 || tasks.length === 0) return null;
  const open = weeks.findIndex((w) => w.tasks.some((t) => !t.done));
  const ci = open === -1 ? weeks.length - 1 : open; // all done → last week
  const current = weeks[ci];
  const used = current.tasks.reduce((s, t) => s + t.estHours, 0);
  const adding = tasks.reduce((s, t) => s + t.estHours, 0);
  const target = used + adding <= roadmap.hoursPerWeek ? current : (weeks[ci + 1] ?? current);

  const ids = new Set(allTasks(roadmap).map((t) => t.id));
  const fresh = tasks.map((t, i) => {
    let id = t.id || `add-w${target.week}-t${i + 1}`;
    while (ids.has(id)) id = `${id}x`;
    ids.add(id);
    return { ...t, id, done: false };
  });

  return {
    week: target.week,
    roadmap: {
      ...roadmap,
      phases: roadmap.phases.map((p) => ({
        ...p,
        weeks: p.weeks.map((w) => (w.week === target.week ? { ...w, tasks: [...w.tasks, ...fresh] } : w)),
      })),
    },
  };
}

/**
 * What-if estimate: when will the student finish the remaining (open) roadmap work at `hoursPerWeek`?
 * Counts from `now`; use it behind an hours/week slider on the dashboard or roadmap.
 */
export function projectReadyDate(roadmap: Roadmap | null, hoursPerWeek: number, now = new Date()): ReadyEstimate {
  const remainingHours = Math.round(
    allTasks(roadmap).filter((t) => !t.done).reduce((s, t) => s + t.estHours, 0) * 10,
  ) / 10;
  const perWeek = Math.max(1, hoursPerWeek);
  const weeksNeeded = remainingHours === 0 ? 0 : Math.ceil(remainingHours / perWeek);
  const ready = new Date(now);
  ready.setDate(ready.getDate() + weeksNeeded * 7);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    remainingHours,
    weeksNeeded,
    readyDate: `${ready.getFullYear()}-${pad(ready.getMonth() + 1)}-${pad(ready.getDate())}`,
  };
}
