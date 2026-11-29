import { AIError, generateJSON } from "@/lib/ai";
import { fetchRepoSnapshot, parseRepoUrl } from "@/lib/github";
import { effectiveSkills, skillMatches } from "@/lib/progress";
import { githubVerifyPrompt, MENTOR_SYSTEM } from "@/lib/prompts";
import { handlePost } from "@/lib/route-helpers";
import { VerifyGithubAIResponseSchema, VerifyGithubRequestSchema } from "@/lib/schemas";
import type { GithubSkillEvidence, GithubVerifyResult, Level } from "@/lib/types";

export const maxDuration = 60;

/** Body: { repoUrl, profile, verifiedSkills? } */
export async function POST(req: Request) {
  return handlePost(req, VerifyGithubRequestSchema, async ({ repoUrl, profile, verifiedSkills }): Promise<GithubVerifyResult> => {
    const parsed = parseRepoUrl(repoUrl);
    if (!parsed) {
      throw new AIError("That doesn't look like a GitHub repo link. Use the form github.com/your-name/your-repo.", 400);
    }
    const snap = await fetchRepoSnapshot(parsed.owner, parsed.repo);

    if (snap.info.isEmpty) {
      return {
        repo: snap.info,
        verifiedSkills: [],
        summary: "This repository is empty, so there's nothing to verify yet. Push your code (and a README) and try again.",
      };
    }

    const studentSkills = effectiveSkills(profile.skills, verifiedSkills).map((s) => s.name);
    if (studentSkills.length === 0) {
      throw new AIError("Add some skills to your profile first, then we can check which ones this repo proves.", 400);
    }

    const ai = await generateJSON({
      system: MENTOR_SYSTEM,
      prompt: githubVerifyPrompt({ profile, verified: verifiedSkills, repo: snap.info, files: snap.files, readme: snap.readme }),
      schema: VerifyGithubAIResponseSchema,
      temperature: 0.2,
    });

    // Keep only the student's own skills (their spelling), clamp levels, de-duplicate (highest wins).
    const cap = snap.info.isFork ? 2 : 4;
    const bySkill = new Map<string, GithubSkillEvidence>();
    for (const v of ai.verifiedSkills) {
      const name = studentSkills.find((s) => skillMatches(s, v.skill));
      if (!name || v.level < 1) continue;
      const level = Math.min(v.level, cap) as Level;
      const prev = bySkill.get(name);
      if (!prev || level > prev.level) bySkill.set(name, { skill: name, level, evidence: v.evidence });
    }

    return {
      repo: snap.info,
      verifiedSkills: [...bySkill.values()].sort((a, b) => b.level - a.level),
      summary: ai.summary,
    };
  });
}
