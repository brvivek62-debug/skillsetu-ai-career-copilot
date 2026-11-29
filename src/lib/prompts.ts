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

// ---------------- Phase 2 ----------------

export function quizPrompt(profile: Profile, role: string): string {
  return `Student profile (JSON):
${studentJSON(profile)}

Target role: "${role}".
Task: write a 12-question multiple-choice skills quiz that measures this student's REAL level in the 4 skills that matter most for an intern "${role}".
- Choose the 4 skills: prefer skills the student claims (so we can verify them) plus the most important role skills they need. Use short skill names (e.g. "Python", "Statistics", "SQL", "React").
- Exactly 3 questions per skill (12 total), "skill" = that exact skill name.
- Adjust difficulty to their self-rating for that skill: rating 0-1 → mostly "easy"; 2-3 → easy, medium, hard (one each); 4-5 → medium and hard. Skills they don't have → easy.
- Practical questions (read a small code snippet, predict output, pick the right approach) over trivia. Keep each question under 45 words; code inline in backticks.
- Exactly 4 options, exactly one correct, all plausible, similar length. No "All of the above"/"None of the above".
- answerIndex = 0-based index of the correct option. explanation: 1-2 sentences on why it's right.
- id: "q1".."q12".
Respond as {"questions":[...]}.`;
}

export function projectsPrompt(profile: Profile, gap: GapReport): string {
  const high = gap.gaps.filter((g) => g.priority === "high").map((g) => g.skill);
  return `Student profile (JSON):
${studentJSON(profile)}

Skill-gap report (JSON):
${JSON.stringify(gap)}

Task: suggest exactly 3 portfolio projects for this student targeting "${gap.role}": one "Beginner", one "Intermediate", one "Stretch" (in that order).
- Each project must practise their HIGH-priority gaps (${high.join(", ") || gap.keyGap}) and build on their current strengths.
- Make them specific and Indian-student relevant (campus, placements, local businesses, cricket, railways, UPI etc. when natural) — not generic "todo app".
- problem: 1 sentence. features: 3-4. stack: 3-5 tools. skillsCovered: use the gap skill names. steps: 5-6 concrete steps.
- estHours: realistic total hours (Beginner ~8-15, Intermediate ~15-25, Stretch ~25-40); at ${profile.hoursPerWeek} h/week.
- resumeBullet: one strong resume line with an action verb, tech used and a measurable result (metrics may be targets like "~90% accuracy").
- whyYou: 1-2 sentences referencing their exact skills/levels, gaps and interests.
Respond as {"projects":[...]}.`;
}

export function replanPrompt(args: {
  profile: Profile;
  gap: GapReport;
  currentWeek: number;
  totalWeeks: number;
  note: string;
  completed: { title: string; skill: string }[];
  unfinished: { title: string; skill: string; type: string; estHours: number; week: number }[];
  hoursFree: Record<number, number>;
  phaseOutline: { title: string; weekStart: number; weekEnd: number }[];
}): string {
  const { profile, gap, currentWeek, totalWeeks, note } = args;
  return `Student profile (JSON):
${studentJSON(profile)}

Target role: "${gap.role}". Key gap: ${gap.keyGap}. Gaps: ${JSON.stringify(gap.gaps.map((g) => ({ skill: g.skill, current: g.currentLevel, required: g.requiredLevel, priority: g.priority })))}

The student is re-planning. They say they are now in week ${currentWeek} of ${totalWeeks}.
Their note: ${note ? `"${note}"` : "(none)"}
Completed tasks (keep — do NOT repeat): ${JSON.stringify(args.completed)}
Unfinished tasks from the old plan (with their old week): ${JSON.stringify(args.unfinished)}
Old phase outline: ${JSON.stringify(args.phaseOutline)}
Free hours per week (already-completed work is subtracted): ${JSON.stringify(args.hoursFree)}

Task: rebalance the REMAINING plan for weeks ${currentWeek}..${totalWeeks} only.
- If they are behind (unfinished tasks from weeks before ${currentWeek}), carry the important ones forward, merge or drop low-priority ones so it still fits.
- If their note says something was hard, add an extra practice task or slow down on that skill; if they are ahead, add depth or a stretch build task.
- Each week ${currentWeek}..${totalWeeks} appears exactly once with 1-3 tasks; sum of estHours per week MUST be <= that week's free hours.
- task.skill MUST be one of: ${gap.gaps.map((g) => `"${g.skill}"`).join(", ")}. resourceQuery = short search phrase, never a URL.
- Group the weeks into 1-3 phases (weekStart/weekEnd contiguous, first phase starts at ${currentWeek}, last ends at ${totalWeeks}); the final phase should end with an end-to-end project.
- changeSummary: ONE sentence (max 30 words) telling the student what changed and why, referencing their note/progress.
Respond as {"changeSummary": "...", "phases": [...]}.`;
}

export function insightPrompt(profile: Profile, role: string, progress: unknown): string {
  return `Student profile (JSON):
${studentJSON(profile)}

Target role: "${role}". Progress (JSON; "planWeekByDate" = which plan week they should be in by calendar, null if unknown; skill levels are 0-5):
${JSON.stringify(progress)}

Task: act as their coach. Write:
- insight: 2-3 short sentences. Be specific: mention real numbers (tasks done, readiness change, streak, hours this week vs their ${profile.hoursPerWeek} h) and name the skill with the biggest remaining gap. Encouraging but honest if they're behind.
- suggestedAction: ONE concrete action for today or this week (name a task from nextTasks or a skill), under 20 words.
Respond as {"insight": "...", "suggestedAction": "..."}.`;
}
