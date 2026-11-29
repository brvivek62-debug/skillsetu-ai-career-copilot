import { AIError, generateJSON } from "@/lib/ai";
import { allTasks, mergeReplan } from "@/lib/progress";
import { MENTOR_SYSTEM, replanPrompt } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { ReplanAIResponseSchema, ReplanRequestSchema } from "@/lib/schemas";
import type { ReplanResult } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handlePost(req, ReplanRequestSchema, async (body): Promise<ReplanResult> => {
    const { profile, gap, roadmap, note } = body;
    const totalWeeks = roadmap.totalWeeks;
    const currentWeek = Math.min(Math.max(1, body.currentWeek), totalWeeks);
    const hoursPerWeek = roadmap.hoursPerWeek || profile.hoursPerWeek;
    const tasks = allTasks(roadmap);
    const doneIds = new Set([...body.completedTaskIds, ...tasks.filter((t) => t.done).map((t) => t.id)]);
    const open = tasks.filter((t) => !doneIds.has(t.id));
    if (open.length === 0) throw new AIError("Every task is already done — there's nothing left to re-plan.", 400);

    const hoursFree: Record<number, number> = {};
    for (let w = currentWeek; w <= totalWeeks; w++) {
      const doneHours = tasks.filter((t) => t.week === w && doneIds.has(t.id)).reduce((s, t) => s + t.estHours, 0);
      hoursFree[w] = Math.max(0, hoursPerWeek - doneHours);
    }

    const ai = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: replanPrompt({
        profile,
        gap,
        currentWeek,
        totalWeeks,
        note,
        completed: tasks.filter((t) => doneIds.has(t.id)).map((t) => ({ title: t.title, skill: t.skill })),
        unfinished: open.map((t) => ({ title: t.title, skill: t.skill, type: t.type, estHours: t.estHours, week: t.week })),
        hoursFree,
        phaseOutline: roadmap.phases.map((p) => ({ title: p.title, weekStart: p.weekStart, weekEnd: p.weekEnd })),
      }),
      schema: ReplanAIResponseSchema,
      temperature: 0.5,
    });

    const merged = mergeReplan(roadmap, ai.phases, currentWeek, doneIds, hoursPerWeek, `r${Date.now().toString(36)}`);
    return { roadmap: { ...merged, role: roadmap.role }, changeSummary: ai.changeSummary };
  });
}
