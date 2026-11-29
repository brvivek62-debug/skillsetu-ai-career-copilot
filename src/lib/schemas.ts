// zod schemas mirroring src/lib/types.ts — validate AI responses and API request bodies.
import { z } from "zod";
import type {
  CareerRec,
  JDMatchResult,
  ParsedResume,
  GapReport,
  Level,
  Profile,
  Roadmap,
  SkillGap,
  Task,
} from "./types";

export const ResumeProjectSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(""),
  skills: z.array(z.string().trim().min(1)).default([]),
});

/** Accepts any number (or numeric string) and clamps/rounds it into a 0–5 Level. */
export const LevelSchema = z.coerce
  .number()
  .transform((n) => Math.max(0, Math.min(5, Math.round(n))) as Level);

const Score100 = z.coerce.number().transform((n) => Math.max(0, Math.min(100, Math.round(n))));
const PosHours = z.coerce.number().transform((n) => Math.max(0.5, Math.round(n * 2) / 2));
const Str = z.string().trim().min(1);
const StrList = z.array(Str);

export const ProfileSchema = z.object({
  name: z.string().trim().default("Student"),
  degree: z.string().trim().default(""),
  branch: z.string().trim().default(""),
  year: z.string().trim().default(""),
  college: z.string().trim().optional(),
  interests: z.array(z.string()).default([]),
  skills: z.array(z.object({ name: Str, selfLevel: LevelSchema })).default([]),
  experience: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  goal: z.string().trim().default("Not sure"),
  hoursPerWeek: z.coerce.number().min(1).max(60).default(10),
  timelineWeeks: z.coerce.number().int().min(1).max(52).default(12),
  projects: z.array(z.lazy(() => ResumeProjectSchema)).max(10).optional(),
}) satisfies z.ZodType<Profile, unknown>;

export const CareerRecSchema = z.object({
  role: Str,
  fitScore: Score100,
  whyYou: Str,
  whatTheyDo: Str,
  coreSkills: StrList,
  firstStep: Str,
  starterProject: Str,
}) satisfies z.ZodType<CareerRec, unknown>;

export const CareersResponseSchema = z.object({ careers: z.array(CareerRecSchema).min(1).max(4) });

export const SkillGapSchema = z.object({
  skill: Str,
  currentLevel: LevelSchema,
  requiredLevel: LevelSchema,
  status: z.enum(["strong", "partial", "missing"]),
  priority: z.enum(["high", "medium", "low"]),
  why: Str,
}) satisfies z.ZodType<SkillGap, unknown>;

export const GapReportSchema = z.object({
  role: Str,
  readinessScore: Score100,
  strengths: z.array(z.string()),
  summary: Str,
  keyGap: Str,
  gaps: z.array(SkillGapSchema).min(1),
  nextStep: Str,
}) satisfies z.ZodType<GapReport, unknown>;

export const TaskSchema = z.object({
  id: z.string().default(""),
  title: Str,
  type: z.enum(["learn", "practice", "build"]),
  estHours: PosHours,
  skill: Str,
  resourceQuery: Str,
  done: z.boolean().optional(),
}) satisfies z.ZodType<Task, unknown>;

export const RoadmapSchema = z.object({
  role: Str,
  totalWeeks: z.coerce.number().int().min(1),
  hoursPerWeek: z.coerce.number().min(1),
  phases: z
    .array(
      z.object({
        title: Str,
        weekStart: z.coerce.number().int().min(1),
        weekEnd: z.coerce.number().int().min(1),
        focus: Str,
        milestone: Str,
        carriedForward: z.boolean().optional(),
        weeks: z
          .array(
            z.object({
              week: z.coerce.number().int().min(1),
              theme: Str,
              tasks: z.array(TaskSchema).min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
}) satisfies z.ZodType<Roadmap, unknown>;

/** Request bodies */
export const CareersRequestSchema = z.object({ profile: ProfileSchema });

export const VerifiedSkillsSchema = z.record(z.string(), LevelSchema).default({});

export const GapRequestSchema = z.object({
  profile: ProfileSchema,
  selectedRole: Str,
  verifiedSkills: VerifiedSkillsSchema,
});

export const RoadmapRequestSchema = z.object({
  profile: ProfileSchema,
  gap: GapReportSchema,
});

// ---------------- Phase 2 ----------------

export const QuizQuestionSchema = z.object({
  id: z.string().default(""),
  skill: Str,
  question: Str,
  options: z.array(Str).length(4),
  answerIndex: z.coerce.number().int().min(0).max(3),
  explanation: Str,
  difficulty: z.enum(["easy", "medium", "hard"]),
});
export const QuizResponseSchema = z.object({ questions: z.array(QuizQuestionSchema).min(8).max(16) });
export const QuizRequestSchema = z.object({
  profile: ProfileSchema,
  selectedRole: Str,
});

export const ProjectIdeaSchema = z.object({
  title: Str,
  level: z.enum(["Beginner", "Intermediate", "Stretch"]),
  problem: Str,
  features: StrList.min(2),
  stack: StrList.min(1),
  skillsCovered: StrList.min(1),
  estHours: z.coerce.number().transform((n) => Math.max(1, Math.round(n))),
  steps: StrList.min(3),
  resumeBullet: Str,
  whyYou: Str,
});
export const ProjectsResponseSchema = z.object({ projects: z.array(ProjectIdeaSchema).min(3).max(4) });
export const ProjectsRequestSchema = z.object({ profile: ProfileSchema, gap: GapReportSchema });

/** What the AI returns for a re-plan: only the weeks from currentWeek onwards. */
export const ReplanAIResponseSchema = z.object({
  changeSummary: Str,
  phases: RoadmapSchema.shape.phases,
});
export const ReplanRequestSchema = z.object({
  profile: ProfileSchema,
  gap: GapReportSchema,
  roadmap: RoadmapSchema,
  completedTaskIds: z.array(z.string()).default([]),
  currentWeek: z.coerce.number().int().min(1),
  note: z.string().trim().max(500).default(""),
});

export const InsightResponseSchema = z.object({ insight: Str, suggestedAction: Str });
export const InsightRequestSchema = z.object({
  profile: ProfileSchema,
  role: Str,
  progress: z.object({
    percent: z.number(),
    tasksDone: z.number(),
    tasksTotal: z.number(),
    hoursDone: z.number(),
    hoursThisWeek: z.number(),
    currentWeek: z.number(),
    totalWeeks: z.number(),
    planWeekByDate: z.number().nullable(),
    streakDays: z.number(),
    readiness: z.number(),
    startReadiness: z.number(),
    skills: z.array(z.object({ skill: z.string(), current: z.number(), required: z.number() })),
    nextTasks: z.array(z.string()),
    milestonesReached: z.array(z.string()),
  }),
});

// ---------------- Résumé + JD match ----------------

/** Empty strings from the model become undefined (field not found). */
const OptStr = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v ? v : undefined));

export const ParsedResumeSchema = z.object({
  name: OptStr,
  degree: OptStr,
  branch: OptStr,
  year: OptStr,
  college: OptStr,
  skills: z.array(z.object({ name: Str, selfLevel: LevelSchema })).max(25).default([]),
  interests: z.array(Str).max(12).default([]),
  projects: z.array(ResumeProjectSchema).max(8).default([]),
}) satisfies z.ZodType<ParsedResume, unknown>;

/** ~3 MB PDF → ~4 MB base64; Vercel's request body limit is 4.5 MB. */
export const MAX_RESUME_BASE64 = 4_000_000;

export const ParseResumeRequestSchema = z.object({
  fileBase64: z
    .string()
    .min(100, "The file looks empty.")
    .max(MAX_RESUME_BASE64, "That PDF is too large — please upload one under 3 MB.")
    .transform((v) => v.replace(/^data:[^;]+;base64,/, "")),
  mimeType: z.literal("application/pdf").default("application/pdf"),
});

export const JDMatchResponseSchema = z.object({
  matchPercent: Score100,
  roleTitle: Str,
  matchedSkills: z.array(Str),
  missingSkills: z.array(
    z.object({ skill: Str, importance: z.enum(["must-have", "nice-to-have"]), why: Str }),
  ),
  verdict: Str,
  tasksToAdd: z.array(TaskSchema).max(8),
}) satisfies z.ZodType<JDMatchResult, unknown>;

export const JDMatchRequestSchema = z.object({
  profile: ProfileSchema,
  verifiedSkills: VerifiedSkillsSchema,
  jobDescription: z
    .string()
    .trim()
    .min(80, "Paste the full job description (at least a few lines).")
    .max(15_000, "That job description is too long — paste just the role and requirements."),
});

// ---------------- GitHub verification ----------------

export const VerifyGithubRequestSchema = z.object({
  repoUrl: z.string().trim().min(3, "Paste a GitHub repository link.").max(300),
  profile: ProfileSchema,
  verifiedSkills: VerifiedSkillsSchema,
});

export const VerifyGithubAIResponseSchema = z.object({
  verifiedSkills: z
    .array(z.object({ skill: Str, level: LevelSchema, evidence: Str }))
    .max(15)
    .default([]),
  summary: Str,
});

// ---------------- Interview ----------------

const InterviewTypeSchema = z.enum(["Technical", "HR", "Project discussion"]);

/** Suggested projects the page may pass along (only the fields the prompt uses). */
const InterviewProjectSchema = z.object({
  title: Str,
  level: z.string().optional(),
  skillsCovered: z.array(z.string()).default([]),
  stack: z.array(z.string()).default([]),
});

export const InterviewRequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("questions"),
    type: InterviewTypeSchema.default("Technical"),
    profile: ProfileSchema,
    selectedRole: Str,
    projects: z.array(InterviewProjectSchema).max(6).default([]),
    verifiedSkills: VerifiedSkillsSchema,
  }),
  z.object({
    mode: z.literal("evaluate"),
    type: InterviewTypeSchema.default("Technical"),
    question: z.string().trim().min(5).max(800),
    answer: z.string().trim().min(15, "Write a fuller answer (at least 15 characters).").max(5000, "That answer is too long — keep it under 5,000 characters."),
    profile: ProfileSchema,
    selectedRole: Str,
  }),
]);

export const InterviewQuestionsAISchema = z.object({
  questions: z
    .array(z.object({ question: Str, hint: Str }))
    .min(5)
    .max(7),
});

export const InterviewEvaluationAISchema = z.object({
  score: z.coerce.number().transform((n) => Math.max(0, Math.min(10, Math.round(n)))),
  strengths: z.array(Str).max(4).default([]),
  improve: z.array(Str).min(1).max(4),
  modelAnswer: Str,
});
