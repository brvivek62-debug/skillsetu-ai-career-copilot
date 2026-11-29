// SkillSetu shared types — owned by Claude Code ("Brain").
// Antigravity ("Face") imports from "@/lib/types" and never edits this file.
// Need a new field? Write the request in NOTES.md.

export type Level = 0 | 1 | 2 | 3 | 4 | 5;

export type Experience = "Beginner" | "Intermediate" | "Advanced";

export type ProfileSkill = { name: string; selfLevel: Level };

export type Profile = {
  name: string;
  degree: string;
  branch: string;
  year: string;
  college?: string;
  interests: string[];
  skills: ProfileSkill[];
  experience: Experience;
  goal: string; // a role, or "Not sure"
  hoursPerWeek: number; // e.g. 10
  timelineWeeks: number; // e.g. 12
  /** Optional: projects the student already built (e.g. imported from a résumé). */
  projects?: ResumeProject[];
};

export type ResumeProject = { title: string; description: string; skills: string[] };

export type CareerRec = {
  role: string;
  fitScore: number; // 0–100
  whyYou: string;
  whatTheyDo: string;
  coreSkills: string[];
  firstStep: string;
  starterProject: string;
};

export type QuizQuestion = {
  id: string;
  skill: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
};

export type SkillGap = {
  skill: string;
  currentLevel: Level;
  requiredLevel: Level;
  status: "strong" | "partial" | "missing";
  priority: "high" | "medium" | "low";
  why: string;
};

export type GapReport = {
  role: string;
  readinessScore: number; // 0–100
  strengths: string[];
  summary: string;
  keyGap: string;
  gaps: SkillGap[];
  nextStep: string;
};

export type TaskType = "learn" | "practice" | "build";

export type Task = {
  id: string;
  title: string;
  type: TaskType;
  estHours: number;
  skill: string;
  resourceQuery: string;
  done?: boolean;
};

export type RoadmapWeek = { week: number; theme: string; tasks: Task[] };

export type RoadmapPhase = {
  title: string;
  weekStart: number;
  weekEnd: number;
  focus: string;
  milestone: string;
  weeks: RoadmapWeek[];
  /** Set by re-plan when unfinished work from this phase was moved to later weeks (milestone not reached). */
  carriedForward?: boolean;
};

export type Roadmap = {
  role: string;
  totalWeeks: number;
  hoursPerWeek: number;
  phases: RoadmapPhase[];
};

export type ProjectIdea = {
  title: string;
  level: "Beginner" | "Intermediate" | "Stretch";
  problem: string;
  features: string[];
  stack: string[];
  skillsCovered: string[];
  estHours: number;
  steps: string[];
  resumeBullet: string;
  whyYou: string;
};

// ---- Additional shared types (beyond spec §4, needed by API routes / pages) ----

/** Verified level per skill name, from the quiz (0–5). */
export type VerifiedSkills = Record<string, Level>;

/** questionId -> chosen option index */
export type QuizAnswers = Record<string, number>;

export type InterviewType = "Technical" | "HR" | "Project discussion";

export type InterviewQuestion = {
  id: string;
  question: string;
  type: InterviewType;
  hint: string; // what a good answer should cover
};

export type InterviewEvaluation = {
  score: number; // 0–10 (integer)
  strengths: string[]; // what was good in the answer
  /** Same array as `strengths` (kept so existing UI that reads `good` keeps working). */
  good: string[];
  improve: string[];
  modelAnswer: string;
};

export type InterviewLogEntry = {
  id: string;
  type: InterviewType;
  question: string;
  answer: string;
  evaluation?: InterviewEvaluation;
  at: string; // ISO timestamp
};

export type ActivityKind =
  | "profile_saved"
  | "careers_generated"
  | "role_selected"
  | "quiz_completed"
  | "gap_generated"
  | "roadmap_generated"
  | "roadmap_replanned"
  | "task_done"
  | "task_undone"
  | "projects_generated"
  | "interview_answered"
  | "jd_matched"
  | "tasks_added"
  | "resume_imported"
  | "github_verified"
  | "demo_loaded";

export type ActivityEvent = {
  id: string;
  kind: ActivityKind;
  at: string; // ISO timestamp
  detail?: string; // e.g. task id or role
};

/** POST /api/replan response */
export type ReplanResult = { roadmap: Roadmap; changeSummary: string };

/** POST /api/insight response */
export type CoachInsight = { insight: string; suggestedAction: string };

/** Static role catalogue entry (src/lib/roles.ts) */
export type RoleInfo = { title: string; oneLiner: string; coreSkills: string[] };

/** Shape of every API error response: { error: string } with non-2xx status. */
export type ApiError = { error: string };

/** POST /api/parse-resume response: only the fields found in the résumé (merge into the onboarding form). */
export type ParsedResume = {
  name?: string;
  degree?: string;
  branch?: string;
  year?: string;
  college?: string;
  skills: ProfileSkill[]; // selfLevel estimated from evidence in the résumé
  interests: string[];
  projects: ResumeProject[];
};

export type JDMissingSkill = { skill: string; importance: "must-have" | "nice-to-have"; why: string };

/** POST /api/jd-match response */
export type JDMatchResult = {
  matchPercent: number; // 0–100
  roleTitle: string;
  matchedSkills: string[];
  missingSkills: JDMissingSkill[];
  verdict: string;
  tasksToAdd: Task[];
};

/** projectReadyDate() result for the what-if hours slider */
export type ReadyEstimate = {
  remainingHours: number;
  weeksNeeded: number;
  readyDate: string; // ISO date (yyyy-mm-dd)
};

/** One skill on the passport: live level (rises with completed tasks) + quiz-verified level if any. */
export type PassportSkill = {
  name: string;
  currentLevel: number; // 0–5, may be fractional (e.g. 3.5) as roadmap tasks are completed
  verifiedLevel: Level | null; // from the skills quiz; null if not verified
  requiredLevel: Level | null; // for the target role, if it's in the gap report
};

/** getPassportData() / usePassportData() — a read-only snapshot for a shareable "skill passport". */
export type PassportData = {
  name: string;
  college: string | null;
  targetRole: string | null;
  readinessPercent: number | null; // live readiness; null until a gap report exists
  topSkills: PassportSkill[]; // up to 5, strongest first
  roadmapPercent: number; // 0 when there's no roadmap
  currentWeek: number | null; // null when there's no roadmap
  totalWeeks: number | null;
  streakDays: number;
  milestonesReached: { title: string; milestone: string }[];
  jdMatch: { matchPercent: number; roleTitle: string; at: string } | null; // latest JD match
};

/** Public repo metadata returned by POST /api/verify-github */
export type GithubRepoInfo = {
  fullName: string; // "owner/repo"
  url: string; // https://github.com/owner/repo
  description: string | null;
  languages: { name: string; percent: number }[]; // by bytes, largest first
  stars: number;
  isFork: boolean;
  isEmpty: boolean;
  pushedAt: string | null; // ISO timestamp of last push
};

export type GithubSkillEvidence = {
  skill: string; // one of the student's skills (their spelling)
  level: Level; // 1–4 (repo evidence alone never proves 5)
  evidence: string; // one sentence citing files / languages / README
};

/** POST /api/verify-github response */
export type GithubVerifyResult = {
  repo: GithubRepoInfo;
  verifiedSkills: GithubSkillEvidence[]; // empty for an empty repo or when nothing is proven
  summary: string;
};
