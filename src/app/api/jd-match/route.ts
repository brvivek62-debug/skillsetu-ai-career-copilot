import { generateJSON } from "@/lib/ai";
import { jdMatchPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { JDMatchRequestSchema, JDMatchResponseSchema } from "@/lib/schemas";
import type { JDMatchResult } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handlePost(req, JDMatchRequestSchema, async ({ profile, verifiedSkills, jobDescription }): Promise<JDMatchResult> => {
    const res = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: jdMatchPrompt(profile, verifiedSkills, jobDescription),
      schema: JDMatchResponseSchema,
      temperature: 0.3,
    });
    // Unique ids (so they never collide with roadmap ids) and keep total hours within the weekly budget.
    const stamp = Date.now().toString(36);
    const total = res.tasksToAdd.reduce((s, t) => s + t.estHours, 0);
    const scale = total > profile.hoursPerWeek ? profile.hoursPerWeek / total : 1;
    const tasksToAdd = res.tasksToAdd.map((t, i) => ({
      ...t,
      id: `jd${stamp}-t${i + 1}`,
      estHours: scale < 1 ? Math.max(0.5, Math.floor(t.estHours * scale * 2) / 2) : t.estHours,
      done: false,
    }));
    // Must-haves first.
    const missingSkills = [...res.missingSkills].sort(
      (a, b) => Number(b.importance === "must-have") - Number(a.importance === "must-have"),
    );
    return { ...res, missingSkills, tasksToAdd };
  });
}
