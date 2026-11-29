import { generateJSON } from "@/lib/ai";
import { careersPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { CareersRequestSchema, CareersResponseSchema } from "@/lib/schemas";
import type { CareerRec } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handlePost(req, CareersRequestSchema, async ({ profile }): Promise<CareerRec[]> => {
    const { careers } = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: careersPrompt(profile),
      schema: CareersResponseSchema,
      temperature: 0.6,
    });
    return [...careers].sort((a, b) => b.fitScore - a.fitScore).slice(0, 3);
  });
}
