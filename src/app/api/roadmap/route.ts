import { generateJSON } from "@/lib/ai";
import { normalizeRoadmap } from "@/lib/progress";
import { MENTOR_SYSTEM, roadmapPrompt } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { RoadmapRequestSchema, RoadmapSchema } from "@/lib/schemas";
import type { Roadmap } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handlePost(req, RoadmapRequestSchema, async ({ profile, gap }): Promise<Roadmap> => {
    const roadmap = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: roadmapPrompt(profile, gap),
      schema: RoadmapSchema,
      temperature: 0.5,
    });
    return normalizeRoadmap({ ...roadmap, role: gap.role }, profile.hoursPerWeek);
  });
}
