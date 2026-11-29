// Prompt builders for every AI route. Server only.
import type { GapReport, Profile, VerifiedSkills } from "./types";
import { ROLES } from "./roles";
import { effectiveSkills } from "./progress";

export const MENTOR_SYSTEM = `You are SkillSetu, an honest, encouraging AI career mentor for Indian college students (B.Tech, BCA, B.Sc, MCA etc.) aiming for tech internships and placements.
Rules:
- Personalise EVERYTHING. Every "whyYou"/"why"/"reason" must explicitly mention the student's own inputs (their year, branch, specific skills and levels, interests, hours per week, timeline). Generic advice is a failure.
- Be honest about gaps but kind. Simple English, short sentences.
- Never invent URLs or links. Name well-known free platforms (freeCodeCamp, CS50, Kaggle Learn, roadmap.sh, NPTEL, GeeksforGeeks) only by name.
- Be practical: concrete actions a student can do this week.
- Output compact JSON only.`;

const studentJSON = (profile: Profile, verified: VerifiedSkills = {}) =>
  JSON.stringify({
    ...profile,
    skills: effectiveSkills(profile.skills, verified).map((s) => ({
      name: s.name,
      selfRating: s.selfLevel,
      ...(s.verifiedLevel !== undefined ? { quizVerifiedLevel: s.verifiedLevel } : {}),
    })),
  });

export function careersPrompt(profile: Profile): string {
  const goalLine =
    profile.goal && profile.goal !== "Not sure"
      ? `The student's goal is "${profile.goal}". You MUST include "${profile.goal}" as one of the 3 recommendations and say honestly in its whyYou how well it fits them (its fitScore should be honest, not inflated).`
      : `The student is not sure which role they want. Recommend the 3 best-fit roles.`;
  return `Student profile (JSON):
${studentJSON(profile)}

Task: recommend the top 3 tech career paths for this student, sorted by fitScore (0-100, descending).
${goalLine}
Prefer role titles from this list when they fit: ${ROLES.map((r) => r.title).join(", ")}.
For each: whyYou (2 sentences referencing their exact interests, skills and year), whatTheyDo (1-2 sentences), coreSkills (5-6 skills), firstStep (one action doable this week within ${profile.hoursPerWeek} h), starterProject (one beginner-friendly project, one sentence).
Respond as {"careers":[...]}.`;
}

export function gapPrompt(profile: Profile, role: string, verified: VerifiedSkills): string {
  const hasQuiz = Object.keys(verified).length > 0;
  return `Student profile (JSON; "quizVerifiedLevel" is from a skills quiz and is more reliable than "selfRating"):
${studentJSON(profile, verified)}

Target role: "${role}".
Task: produce a skill-gap report for this student vs what an entry-level / intern "${role}" needs.
- gaps: 6-8 of the most important skills for the role. currentLevel 0-5 from the student's data (${hasQuiz ? "use quizVerifiedLevel when present" : "use selfRating"}; 0 if they don't have it), requiredLevel 0-5 for an internship-ready candidate.
- status: "strong" if current >= required, "partial" if current > 0 but below required, "missing" if current is 0 or 1.
- priority: high/medium/low by importance for the role and size of gap.
- why: one sentence referencing the student's own level/skills.
- strengths: 2-4 things they already have going for them (from their skills/interests).
- readinessScore 0-100: honest internship readiness today.
- keyGap: the single biggest gap area in a few words. summary: 2-3 sentences. nextStep: one concrete action for this week within ${profile.hoursPerWeek} h.
Respond with the report JSON, role = "${role}".`;
}

export function roadmapPrompt(profile: Profile, gap: GapReport): string {
  const weeks = profile.timelineWeeks;
  const phases = weeks <= 4 ? 2 : weeks <= 16 ? 4 : 5;
  return `Student profile (JSON):
${studentJSON(profile)}

Skill-gap report (JSON):
${JSON.stringify(gap)}

Task: create a week-by-week learning roadmap to become an internship-ready "${gap.role}" in exactly ${weeks} weeks with ${profile.hoursPerWeek} hours per week.
- ${phases} phases that split the ${weeks} weeks evenly (weekStart/weekEnd, 1-based, contiguous, covering week 1 to ${weeks}). Order from foundations to an end-to-end project in the last phase.
- Every week 1..${weeks} must appear exactly once with a short theme and 2-3 tasks.
- Sum of estHours in each week MUST be <= ${profile.hoursPerWeek}.
- Task type: "learn" (study a concept), "practice" (exercises), "build" (project work). Mix them; the final phase is mostly "build".
- task.skill MUST be exactly one of the gap skill names: ${gap.gaps.map((g) => `"${g.skill}"`).join(", ")}.
- Focus most time on high-priority gaps (key gap: ${gap.keyGap}); skip what they're already strong in.
- resourceQuery: a short search phrase (e.g. "pandas groupby tutorial"), never a URL.
- Each phase: focus (one sentence, may reference the student's situation), milestone (a concrete, checkable outcome).
- task.id: "w<week>-t<n>".
Respond with the roadmap JSON: role "${gap.role}", totalWeeks ${weeks}, hoursPerWeek ${profile.hoursPerWeek}.`;
}
