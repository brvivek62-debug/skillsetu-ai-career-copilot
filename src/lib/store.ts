// SkillSetu client state — owned by Claude Code ("Brain").
// Antigravity ("Face") imports from "@/lib/store" and never edits this file.
// Need a new field/action? Write the request in NOTES.md.
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEMO } from "./demo-data";
import { effectiveSkills, insertTasks, liveReadiness, liveSkills, progressSummary, skillMatches } from "./progress";
import type {
  ActivityEvent,
  ActivityKind,
  CareerRec,
  CoachInsight,
  GapReport,
  InterviewEvaluation,
  InterviewLogEntry,
  JDMatchResult,
  Level,
  PassportData,
  PassportSkill,
  Profile,
  ProjectIdea,
  QuizQuestion,
  QuizAnswers,
  Roadmap,
  Task,
  VerifiedSkills,
} from "./types";

export type SkillSetuState = {
  profile: Profile | null;
  careers: CareerRec[];
  selectedRole: string | null;
  quiz: QuizQuestion[];
  quizAnswers: QuizAnswers;
  verifiedSkills: VerifiedSkills;
  gap: GapReport | null;
  roadmap: Roadmap | null;
  /** One-line summary from the last adaptive re-plan (shown as a banner). */
  lastChangeSummary: string | null;
  projects: ProjectIdea[];
  interviewLog: InterviewLogEntry[];
  activity: ActivityEvent[];
  /** Last AI coach insight + the tasksDone count it was generated for (re-fetch when progress changes). */
  coachInsight: (CoachInsight & { forTasksDone: number; at: string }) | null;
  /** Last JD-match result (/match page) + the pasted job description. */
  jdMatch: (JDMatchResult & { jobDescription: string; at: string }) | null;
  isDemo: boolean;
};

export type SkillSetuActions = {
  setProfile: (profile: Profile) => void;
  setCareers: (careers: CareerRec[]) => void;
  /** Choosing a new role clears everything downstream of it (quiz, gap, roadmap, projects). */
  selectRole: (role: string) => void;
  setQuiz: (quiz: QuizQuestion[]) => void;
  answerQuiz: (questionId: string, optionIndex: number) => void;
  setVerifiedSkills: (skills: VerifiedSkills) => void;
  /** Grades quizAnswers against quiz and stores verifiedSkills (clears gap so it re-runs). Returns the result. */
  gradeQuiz: () => VerifiedSkills;
  /** Clear quiz and fall back to self-ratings. */
  skipQuiz: () => void;
  setGap: (gap: GapReport) => void;
  setRoadmap: (roadmap: Roadmap, changeSummary?: string) => void;
  toggleTask: (taskId: string) => void;
  dismissChangeSummary: () => void;
  setProjects: (projects: ProjectIdea[]) => void;
  /** Appends a "build" task for this project to the current (or next) roadmap week. Returns the week, or null. */
  addProjectToRoadmap: (project: ProjectIdea) => number | null;
  /**
   * Inserts tasks into the current week if they fit its hours, else the next week. Ids are made unique.
   * Returns the week number used, or null if there is no roadmap.
   */
  addTasksToRoadmap: (tasks: Task[]) => number | null;
  setJdMatch: (result: JDMatchResult, jobDescription: string) => void;
  /**
   * Raise verified skill levels from outside evidence (e.g. /api/verify-github). Never lowers a level.
   * Matches existing verified skills loosely ("ML fundamentals" ~ "ml-fundamentals"). Does NOT clear the gap
   * report (unlike gradeQuiz) so the roadmap stays visible; /gaps "Re-analyse" picks up the new levels.
   * Returns only the skills that actually went up.
   */
  applyVerifiedSkills: (
    skills: { skill: string; level: Level }[],
    source?: string,
  ) => { skill: string; from: Level | null; to: Level }[];
  addInterviewEntry: (entry: Omit<InterviewLogEntry, "id" | "at">) => string;
  setInterviewEvaluation: (entryId: string, evaluation: InterviewEvaluation) => void;
  setCoachInsight: (insight: CoachInsight, forTasksDone: number) => void;
  logActivity: (kind: ActivityKind, detail?: string) => void;
  resetAll: () => void;
  /** Loads demo student "Case A" (profile, careers, gap, roadmap, projects) — no API call. */
  loadDemo: () => void;
};

export type SkillSetuStore = SkillSetuState & SkillSetuActions;

const initialState: SkillSetuState = {
  profile: null,
  careers: [],
  selectedRole: null,
  quiz: [],
  quizAnswers: {},
  verifiedSkills: {},
  gap: null,
  roadmap: null,
  lastChangeSummary: null,
  projects: [],
  interviewLog: [],
  activity: [],
  coachInsight: null,
  jdMatch: null,
  isDemo: false,
};

const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

const event = (kind: ActivityKind, detail?: string): ActivityEvent => ({
  id: uid("evt"),
  kind,
  at: new Date().toISOString(),
  detail,
});

const DIFF_WEIGHT = { easy: 1, medium: 2, hard: 3 } as const;
/** Highest level a skill can be verified at, given the hardest question asked for it. */
const DIFF_CAP = { easy: 3, medium: 4, hard: 5 } as const;

/**
 * Quiz score per skill -> 0–5 level. Harder questions count more, and the level is capped
 * by the hardest difficulty asked (3 easy answers right = 3/5, not 5/5).
 */
export function gradeQuizAnswers(quiz: QuizQuestion[], answers: QuizAnswers): VerifiedSkills {
  const tally: Record<string, { got: number; max: number; cap: number }> = {};
  for (const q of quiz) {
    const t = (tally[q.skill] ??= { got: 0, max: 0, cap: 0 });
    const w = DIFF_WEIGHT[q.difficulty];
    t.max += w;
    t.cap = Math.max(t.cap, DIFF_CAP[q.difficulty]);
    if (answers[q.id] === q.answerIndex) t.got += w;
  }
  const out: VerifiedSkills = {};
  for (const [skill, { got, max, cap }] of Object.entries(tally)) {
    out[skill] = Math.round((got / Math.max(max, 1)) * cap) as Level;
  }
  return out;
}

function mapTasks(roadmap: Roadmap, fn: (t: Task) => Task): Roadmap {
  return {
    ...roadmap,
    phases: roadmap.phases.map((p) => ({
      ...p,
      weeks: p.weeks.map((w) => ({ ...w, tasks: w.tasks.map(fn) })),
    })),
  };
}

export const useSkillSetu = create<SkillSetuStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setProfile: (profile) =>
        set((s) => ({ profile, activity: [...s.activity, event("profile_saved")] })),

      setCareers: (careers) =>
        set((s) => ({ careers, activity: [...s.activity, event("careers_generated")] })),

      selectRole: (role) =>
        set((s) =>
          s.selectedRole === role
            ? {}
            : {
                selectedRole: role,
                quiz: [],
                quizAnswers: {},
                verifiedSkills: {},
                gap: null,
                roadmap: null,
                lastChangeSummary: null,
                projects: [],
                activity: [...s.activity, event("role_selected", role)],
              },
        ),

      setQuiz: (quiz) => set({ quiz, quizAnswers: {} }),

      answerQuiz: (questionId, optionIndex) =>
        set((s) => ({ quizAnswers: { ...s.quizAnswers, [questionId]: optionIndex } })),

      // New verified levels invalidate the gap report so /gaps re-analyses with them.
      setVerifiedSkills: (verifiedSkills) => set({ verifiedSkills, gap: null }),

      gradeQuiz: () => {
        const { quiz, quizAnswers } = get();
        const verifiedSkills = gradeQuizAnswers(quiz, quizAnswers);
        set((s) => ({ verifiedSkills, gap: null, activity: [...s.activity, event("quiz_completed")] }));
        return verifiedSkills;
      },

      skipQuiz: () => set({ quiz: [], quizAnswers: {}, verifiedSkills: {} }),

      setGap: (gap) => set((s) => ({ gap, activity: [...s.activity, event("gap_generated", gap.role)] })),

      setRoadmap: (roadmap, changeSummary) =>
        set((s) => ({
          roadmap,
          lastChangeSummary: changeSummary ?? null,
          coachInsight: null,
          activity: [
            ...s.activity,
            event(changeSummary ? "roadmap_replanned" : "roadmap_generated", roadmap.role),
          ],
        })),

      toggleTask: (taskId) =>
        set((s) => {
          if (!s.roadmap) return {};
          let nowDone = false;
          const roadmap = mapTasks(s.roadmap, (t) => {
            if (t.id !== taskId) return t;
            nowDone = !t.done;
            return { ...t, done: nowDone };
          });
          return {
            roadmap,
            activity: [...s.activity, event(nowDone ? "task_done" : "task_undone", taskId)],
          };
        }),

      dismissChangeSummary: () => set({ lastChangeSummary: null }),

      setProjects: (projects) =>
        set((s) => ({ projects, activity: [...s.activity, event("projects_generated")] })),

      addProjectToRoadmap: (project) =>
        get().addTasksToRoadmap([
          {
            id: uid("proj"),
            title: `Build project: ${project.title}`,
            type: "build",
            estHours: project.estHours,
            skill: project.skillsCovered[0] ?? "Projects",
            resourceQuery: `${project.title} ${project.stack.slice(0, 2).join(" ")} tutorial`,
          },
        ]),

      addTasksToRoadmap: (tasks) => {
        const { roadmap } = get();
        if (!roadmap) return null;
        const res = insertTasks(roadmap, tasks);
        if (!res) return null;
        set((s) => ({
          roadmap: res.roadmap,
          coachInsight: null,
          activity: [...s.activity, event("tasks_added", `${tasks.length}@w${res.week}`)],
        }));
        return res.week;
      },

      applyVerifiedSkills: (skills, source) => {
        const verified = { ...get().verifiedSkills };
        const raised: { skill: string; from: Level | null; to: Level }[] = [];
        for (const { skill, level } of skills) {
          const key = Object.keys(verified).find((k) => skillMatches(k, skill)) ?? skill;
          const from = verified[key] ?? null;
          const to = Math.max(0, Math.min(5, Math.round(level))) as Level;
          if (from === null || to > from) {
            verified[key] = to;
            raised.push({ skill: key, from, to });
          }
        }
        if (raised.length) {
          set((s) => ({
            verifiedSkills: verified,
            coachInsight: null,
            activity: [...s.activity, event("github_verified", source)],
          }));
        }
        return raised;
      },

      setJdMatch: (result, jobDescription) =>
        set((s) => ({
          jdMatch: { ...result, jobDescription, at: new Date().toISOString() },
          activity: [...s.activity, event("jd_matched", result.roleTitle)],
        })),

      addInterviewEntry: (entry) => {
        const id = uid("int");
        set((s) => ({
          interviewLog: [...s.interviewLog, { ...entry, id, at: new Date().toISOString() }],
          activity: [...s.activity, event("interview_answered", entry.type)],
        }));
        return id;
      },

      setInterviewEvaluation: (entryId, evaluation) =>
        set((s) => ({
          interviewLog: s.interviewLog.map((e) => (e.id === entryId ? { ...e, evaluation } : e)),
        })),

      setCoachInsight: (insight, forTasksDone) =>
        set({ coachInsight: { ...insight, forTasksDone, at: new Date().toISOString() } }),

      logActivity: (kind, detail) => set((s) => ({ activity: [...s.activity, event(kind, detail)] })),

      resetAll: () => set({ ...initialState }),

      loadDemo: () =>
        set({
          ...initialState,
          profile: DEMO.profile,
          careers: DEMO.careers,
          selectedRole: DEMO.selectedRole,
          gap: DEMO.gap,
          roadmap: DEMO.roadmap,
          projects: DEMO.projects,
          isDemo: true,
          activity: [event("demo_loaded")],
        }),
    }),
    {
      name: "skillsetu-v1",
      version: 1,
      // Guard: during server prerender there is no browser localStorage.
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? { getItem: () => null, setItem: () => {}, removeItem: () => {} }
          : window.localStorage,
      ),
    },
  ),
);

/**
 * True once the persisted store has been read from localStorage.
 * Use it to avoid hydration mismatches / "no profile" redirects on first render:
 *   const hydrated = useHasHydrated(); if (!hydrated) return <Skeleton />;
 */
export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useSkillSetu.persist.onFinishHydration(onChange),
    () => useSkillSetu.persist.hasHydrated(),
    () => false,
  );
}

// ---------------- Skill passport (read-only selector) ----------------

type PassportInput = Pick<
  SkillSetuState,
  "profile" | "selectedRole" | "verifiedSkills" | "gap" | "roadmap" | "activity" | "jdMatch"
>;

/**
 * Read-only snapshot for a shareable "skill passport". Pure: derives everything from state, changes nothing.
 * Call it outside React as `getPassportData()` (reads the current store), or use `usePassportData()` in components.
 */
export function getPassportData(state: PassportInput = useSkillSetu.getState(), now = new Date()): PassportData {
  const { profile, selectedRole, verifiedSkills, gap, roadmap, activity, jdMatch } = state;
  const matchingGap = gap && (!roadmap || gap.role === roadmap.role) ? gap : null;
  const live = liveSkills(matchingGap, roadmap);
  const verifiedFor = (name: string) => {
    const key = Object.keys(verifiedSkills).find((k) => skillMatches(k, name));
    return key !== undefined ? verifiedSkills[key] : null;
  };

  // Role skills (live level) first, then any other profile skills (verified level, else self-rating).
  const skills: PassportSkill[] = live.map((s) => ({
    name: s.skill,
    currentLevel: s.current,
    verifiedLevel: verifiedFor(s.skill),
    requiredLevel: s.required,
  }));
  for (const s of effectiveSkills(profile?.skills ?? [], verifiedSkills)) {
    if (skills.some((x) => skillMatches(x.name, s.name))) continue;
    skills.push({
      name: s.name,
      currentLevel: s.verifiedLevel ?? s.selfLevel,
      verifiedLevel: s.verifiedLevel ?? null,
      requiredLevel: null,
    });
  }
  const topSkills = skills
    .filter((s) => s.currentLevel > 0)
    .sort(
      (a, b) =>
        b.currentLevel - a.currentLevel ||
        Number(b.verifiedLevel !== null) - Number(a.verifiedLevel !== null) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, 5);

  const summary = progressSummary(roadmap, activity, now);
  const goal = profile?.goal && profile.goal !== "Not sure" ? profile.goal : null;

  return {
    name: profile?.name?.trim() || "Student",
    college: profile?.college?.trim() || null,
    targetRole: roadmap?.role ?? gap?.role ?? selectedRole ?? goal,
    readinessPercent: matchingGap ? liveReadiness(matchingGap, live) : null,
    topSkills,
    roadmapPercent: summary.percent,
    currentWeek: roadmap ? summary.currentWeek : null,
    totalWeeks: roadmap ? summary.totalWeeks : null,
    streakDays: summary.streakDays,
    milestonesReached: summary.milestonesReached,
    jdMatch: jdMatch ? { matchPercent: jdMatch.matchPercent, roleTitle: jdMatch.roleTitle, at: jdMatch.at } : null,
  };
}

/**
 * React hook version of getPassportData(): subscribes to the slices it needs and memoises the result,
 * so it only recomputes when they change (safe to use in render — no infinite re-render loop).
 */
export function usePassportData(): PassportData {
  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const jdMatch = useSkillSetu((s) => s.jdMatch);
  return useMemo(
    () => getPassportData({ profile, selectedRole, verifiedSkills, gap, roadmap, activity, jdMatch }),
    [profile, selectedRole, verifiedSkills, gap, roadmap, activity, jdMatch],
  );
}
