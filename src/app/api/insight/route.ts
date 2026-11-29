import { generateJSON } from "@/lib/ai";
import { insightPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { InsightRequestSchema, InsightResponseSchema } from "@/lib/schemas";
import type { CoachInsight } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handlePost(req, InsightRequestSchema, async ({ profile, role, progress }): Promise<CoachInsight> =>
    generateJSON({
      system: MENTOR_SYSTEM,
      prompt: insightPrompt(profile, role, progress),
      schema: InsightResponseSchema,
      temperature: 0.7,
    }),
  );
}
