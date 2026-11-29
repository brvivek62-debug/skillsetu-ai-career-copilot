import { AIError, generateJSON } from "@/lib/ai";
import { MENTOR_SYSTEM, resumePrompt } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { ParsedResumeSchema, ParseResumeRequestSchema } from "@/lib/schemas";
import type { ParsedResume } from "@/lib/types";

export const maxDuration = 60;

/** Body: { fileBase64: string (raw base64 or data: URL), mimeType?: "application/pdf" } */
export async function POST(req: Request) {
  return handlePost(req, ParseResumeRequestSchema, async ({ fileBase64, mimeType }): Promise<ParsedResume> => {
    // Every PDF starts with "%PDF" = "JVBERi" in base64.
    if (!fileBase64.startsWith("JVBERi")) {
      throw new AIError("That file isn't a PDF. Please upload your résumé as a PDF.", 415);
    }
    const parsed = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: resumePrompt(new Date()),
      schema: ParsedResumeSchema,
      temperature: 0.2,
      files: [{ mimeType, data: fileBase64 }],
    });
    // De-duplicate skills by name (keep the highest level).
    const byName = new Map<string, ParsedResume["skills"][number]>();
    for (const s of parsed.skills) {
      const key = s.name.toLowerCase();
      const prev = byName.get(key);
      if (!prev || s.selfLevel > prev.selfLevel) byName.set(key, s);
    }
    return { ...parsed, skills: [...byName.values()] };
  });
}
