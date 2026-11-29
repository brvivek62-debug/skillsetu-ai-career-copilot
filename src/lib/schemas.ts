// zod schemas mirroring src/lib/types.ts — validate AI responses and API request bodies.
import { z } from "zod";
import type {
  CareerRec,
  GapReport,
  Level,
  Profile,
  Roadmap,
  SkillGap,
  Task,
} from "./types";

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
