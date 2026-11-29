import { generateJSON } from "@/lib/ai";
import { gapPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { GapReportSchema, GapRequestSchema } from "@/lib/schemas";
import type { GapReport, SkillGap } from "@/lib/types";

export const maxDuration = 60;

/** Keep status consistent with the levels, whatever the model said. */
function fixStatus(g: SkillGap): SkillGap {
  const status: SkillGap["status"] =
    g.currentLevel >= g.requiredLevel ? "strong" : g.currentLevel <= 1 ? "missing" : "partial";
  return { ...g, status };
}

export async function POST(req: Request) {
  return handlePost(req, GapRequestSchema, async ({ profile, selectedRole, verifiedSkills }): Promise<GapReport> => {
    const gap = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: gapPrompt(profile, selectedRole, verifiedSkills),
      schema: GapReportSchema,
      temperature: 0.4,
    });
    return { ...gap, role: selectedRole, gaps: gap.gaps.map(fixStatus) };
  });
}
