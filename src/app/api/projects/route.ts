import { generateJSON } from "@/lib/ai";
import { MENTOR_SYSTEM, projectsPrompt } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { ProjectsRequestSchema, ProjectsResponseSchema } from "@/lib/schemas";
import type { ProjectIdea } from "@/lib/types";

export const maxDuration = 60;

const ORDER = { Beginner: 0, Intermediate: 1, Stretch: 2 } as const;

export async function POST(req: Request) {
  return handlePost(req, ProjectsRequestSchema, async ({ profile, gap }): Promise<ProjectIdea[]> => {
    const { projects } = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: projectsPrompt(profile, gap),
      schema: ProjectsResponseSchema,
      temperature: 0.7,
    });
    return [...projects].sort((a, b) => ORDER[a.level] - ORDER[b.level]).slice(0, 3);
  });
}
