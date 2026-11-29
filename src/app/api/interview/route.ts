import { generateJSON } from "@/lib/ai";
import { interviewEvaluatePrompt, interviewQuestionsPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { InterviewEvaluationAISchema, InterviewQuestionsAISchema, InterviewRequestSchema } from "@/lib/schemas";
import type { InterviewEvaluation, InterviewQuestion } from "@/lib/types";

export const maxDuration = 60;

/**
 * { mode: "questions", type, profile, selectedRole, projects?, verifiedSkills? } → InterviewQuestion[] (5)
 * { mode: "evaluate", type, question, answer, profile, selectedRole }            → InterviewEvaluation
 */
export async function POST(req: Request) {
  return handlePost(req, InterviewRequestSchema, async (body): Promise<InterviewQuestion[] | InterviewEvaluation> => {
    if (body.mode === "questions") {
      const { questions } = await generateJSON({
        system: MENTOR_SYSTEM,
        prompt: interviewQuestionsPrompt({
          profile: body.profile,
          role: body.selectedRole,
          type: body.type,
          verified: body.verifiedSkills,
          suggestedProjects: body.projects,
        }),
        schema: InterviewQuestionsAISchema,
        temperature: 0.7,
      });
      const stamp = Date.now().toString(36);
      return questions.slice(0, 5).map((q, i) => ({
        id: `iq${stamp}-${i + 1}`,
        type: body.type,
        question: q.question,
        hint: q.hint,
      }));
    }

    const ev = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: interviewEvaluatePrompt({
        profile: body.profile,
        role: body.selectedRole,
        type: body.type,
        question: body.question,
        answer: body.answer,
      }),
      schema: InterviewEvaluationAISchema,
      temperature: 0.3,
    });
    return { score: ev.score, strengths: ev.strengths, good: ev.strengths, improve: ev.improve, modelAnswer: ev.modelAnswer };
  });
}
