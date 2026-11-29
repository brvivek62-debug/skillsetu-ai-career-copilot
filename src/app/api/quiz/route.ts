import { generateJSON } from "@/lib/ai";
import { MENTOR_SYSTEM, quizPrompt } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { QuizRequestSchema, QuizResponseSchema } from "@/lib/schemas";
import type { QuizQuestion } from "@/lib/types";

export const maxDuration = 60;

/** Models love putting the answer first — shuffle options and remap answerIndex. */
function shuffleOptions(q: QuizQuestion): QuizQuestion {
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answerIndex: order.indexOf(q.answerIndex) };
}

export async function POST(req: Request) {
  return handlePost(req, QuizRequestSchema, async ({ profile, selectedRole }): Promise<QuizQuestion[]> => {
    const { questions } = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: quizPrompt(profile, selectedRole),
      schema: QuizResponseSchema,
      temperature: 0.5,
    });
    return questions.slice(0, 12).map((q, i) => shuffleOptions({ ...q, id: `q${i + 1}` }));
  });
}
