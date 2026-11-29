# PROJECT SPEC — "SkillSetu: AI Career Copilot" (UnsaidTalks Hackathon, 29 Nov 2026)

> SkillSetu = a *setu* (bridge) from where a student is today to the career they want. Use the name "SkillSetu" in the UI, page titles and README.

You are my senior full-stack engineer. We have a **hard 6-hour build window** on an Apple Silicon Mac. Build a working, demo-ready MVP of an **AI-powered career development platform for students**, in phases. **Two AI agents work on this repo at the same time (Claude Code and Antigravity) — read section 0 and only touch the files you own.** After each phase: run `npm run build` (must pass), tell me exactly how to test what you built, then STOP and wait for me to say "next phase". **Do not run git commands — I commit.**

Priorities, in this order: **it works end-to-end** > AI is meaningfully personalised > clean UX > extra features. Never leave the app in a broken state. If something is taking too long, simplify it and tell me.

---

## 0. Who builds what (STRICT file ownership — prevents merge conflicts)

**Claude Code = "Brain"** (logic, data, AI)
- `src/lib/**` — types.ts, store.ts, ai.ts, demo-data.ts, roles.ts, progress.ts (skill-level / readiness / streak calculations)
- `src/app/api/**` — every AI route
- Pages: `/careers`, `/gaps`, `/roadmap` (+ re-plan dialog), `/dashboard`
- `.env.example`, `.gitignore`, README.md (Phase 4)

**Antigravity = "Face"** (design system, UI, QA)
- `src/components/ui/**` — Card, Button, Chip, Slider, ProgressRing, AnimatedNumber, Skeleton + rotating loading text, ErrorState (Retry / Use demo data), Badge, Dialog, Toast
- `src/components/layout/**` — Navbar, JourneyStepper, PageTransition
- `src/app/layout.tsx`, `src/app/globals.css`, Tailwind theme (navy design system, section 6)
- Pages: `/` landing, `/onboarding`, `/assess` (quiz UI), `/projects`, `/interview`
- Browser QA of the whole app in Phase 3

**Contract between the two:**
- Claude Code creates `src/lib/types.ts` and `src/lib/store.ts` **first** (within 10 minutes) exactly as in section 4. Antigravity imports from `@/lib/types` and `@/lib/store` and never edits them — if it needs a new field/action, it writes the request in `NOTES.md` and I relay it.
- Claude Code imports shared UI from `@/components/ui/*`. Until Antigravity's component exists, use a minimal placeholder in your own page file and swap later.
- API routes (all `POST`, JSON in/out): `/api/careers`, `/api/quiz`, `/api/gap`, `/api/roadmap`, `/api/replan`, `/api/projects`, `/api/insight`, `/api/interview` (`{mode:"questions"|"evaluate"}`). Request = relevant store slices; response = the matching type in section 4. Client helper `src/lib/api.ts` (`postJSON<T>(path, body)`) is owned by Claude Code.

## 1. The problem (from the official brief)

Students don't know which tech career to pick, what skills they need, or whether they're progressing. Build a platform that understands a student's **education, skills, interests and goals**, then helps them:

1. Discover career paths  2. Assess their skills  3. Identify skill gaps  4. Get an AI-personalised roadmap  5. Discover practical projects  6. Track progress  7. Prepare for interviews

**Judging:** Functionality 25% · AI integration 20% · Problem understanding 15% · UI/UX 15% · Demo video 15% · Innovation 10%. Judges also look at: personalisation (not generic), practical/actionable steps, adaptability (recommendations evolve as the student progresses), innovation.

The brief's own sample cases — use these as test inputs; outputs must look at least this good:
- **Case A:** B.Tech CSE 2nd year · interests AI, Problem Solving · skills Python, Basic Maths · goal "Not sure" → should recommend AI/ML Engineer + Data Scientist, skills Python/Statistics/Linear Algebra/ML fundamentals, a beginner AI project.
- **Case B:** Target Full Stack Developer · skills HTML, CSS, JavaScript · Beginner → strengths "frontend fundamentals", gaps React, Backend, APIs, Databases, Git; key gap = backend + databases.
- **Case C:** Target AI/ML Engineer · Python, Basic Maths · 10 h/week · 12 weeks → 4 phases of 3 weeks (Python+Maths → Data Analysis → ML → End-to-end project).

---

## 2. Tech stack (do not deviate)

- **Next.js (App Router) + TypeScript + Tailwind CSS** (project is already scaffolded with `create-next-app`, `src/` dir, `@/*` alias)
- **AI:** Google Gemini API via the official `@google/genai` SDK, called **only from server route handlers** (`src/app/api/*/route.ts`). Key in `process.env.GEMINI_API_KEY`, model in `process.env.GEMINI_MODEL`. Never expose the key to the client; never prefix it with `NEXT_PUBLIC_`.
- **State:** `zustand` with `persist` middleware → localStorage. **No database, no auth.**
- **UI libs:** `framer-motion` (page/card transitions), `recharts` (radar + progress charts), `lucide-react` (icons). No shadcn init — hand-roll small components to save time.
- **Validation:** `zod` schemas for every AI response.
- **Deploy target:** Vercel (Hobby). Add `export const maxDuration = 60;` to every AI route.
- Create `.env.example` with `GEMINI_API_KEY=` and `GEMINI_MODEL=`. Make sure `.env*.local` is in `.gitignore`.

---

## 3. AI layer (build this first, reuse everywhere)

`src/lib/ai.ts` exporting `generateJSON<T>(opts: { system: string; prompt: string; schema: ZodSchema<T>; temperature?: number }): Promise<T>`:
- Calls Gemini with `config: { responseMimeType: "application/json", systemInstruction, temperature }`.
- Parses `response.text` → JSON → validates with zod. On parse/validation failure, retry **once** with the zod error appended to the prompt ("Fix the JSON to match this schema").
- On HTTP 429 / quota error, retry once with model `process.env.GEMINI_FALLBACK_MODEL` if set.
- Throws a clean error message the UI can show.

**Prompting rules for every AI route (this is what wins the "AI" and "personalisation" marks):**
- Always pass the **full student profile** (and gap report / progress when relevant) as JSON in the prompt.
- Every recommendation must include a `whyYou` / `reason` field that **explicitly references the student's own inputs** (their year, their skills, their interests, their hours/week). Generic advice = failure.
- **Never invent URLs.** For resources, return a short `resourceQuery` string (e.g. "pandas groupby tutorial") — the UI turns it into YouTube and Google search links. Naming well-known free platforms (freeCodeCamp, CS50, Kaggle Learn, roadmap.sh, NPTEL) is fine.
- Indian student context: B.Tech/BCA/etc., internships, placements. Keep language simple and encouraging, but honest about gaps.
- Respect the student's hours/week and timeline — total task hours per week must not exceed `hoursPerWeek`.

---

## 4. Data types (`src/lib/types.ts`)

```ts
type Level = 0 | 1 | 2 | 3 | 4 | 5;
type Profile = {
  name: string; degree: string; branch: string; year: string; college?: string;
  interests: string[];
  skills: { name: string; selfLevel: Level }[];
  experience: "Beginner" | "Intermediate" | "Advanced";
  goal: string;              // a role, or "Not sure"
  hoursPerWeek: number;      // e.g. 10
  timelineWeeks: number;     // e.g. 12
};
type CareerRec = { role: string; fitScore: number; whyYou: string; whatTheyDo: string;
  coreSkills: string[]; firstStep: string; starterProject: string };
type QuizQuestion = { id: string; skill: string; question: string; options: string[];
  answerIndex: number; explanation: string; difficulty: "easy" | "medium" | "hard" };
type SkillGap = { skill: string; currentLevel: Level; requiredLevel: Level;
  status: "strong" | "partial" | "missing"; priority: "high" | "medium" | "low"; why: string };
type GapReport = { role: string; readinessScore: number; strengths: string[];
  summary: string; keyGap: string; gaps: SkillGap[]; nextStep: string };
type Task = { id: string; title: string; type: "learn" | "practice" | "build";
  estHours: number; skill: string; resourceQuery: string; done?: boolean };
type Roadmap = { role: string; totalWeeks: number; hoursPerWeek: number;
  phases: { title: string; weekStart: number; weekEnd: number; focus: string; milestone: string;
    weeks: { week: number; theme: string; tasks: Task[] }[] }[] };
type ProjectIdea = { title: string; level: "Beginner" | "Intermediate" | "Stretch"; problem: string;
  features: string[]; stack: string[]; skillsCovered: string[]; estHours: number;
  steps: string[]; resumeBullet: string; whyYou: string };
```

Zustand store (`src/lib/store.ts`): `profile, careers, selectedRole, quiz, quizAnswers, verifiedSkills, gap, roadmap, projects, interviewLog, activity[]` (timestamped events for the streak / history), plus actions and `resetAll()` and `loadDemo()`.

---

## 5. Pages and features

Global: dark **navy** theme, top nav (Dashboard · Careers · Skills · Roadmap · Projects · Interview), a first-run **journey stepper** (Profile → Careers → Assess → Gaps → Roadmap) that shows where the student is. Every AI call shows an animated skeleton + rotating status text ("Reading your profile…", "Mapping skills to roles…"). Every AI error shows a friendly message with **Retry** and **Use demo data** buttons.

**`/` Landing** — hero ("From career confusion to a clear plan"), 3 feature cards, buttons **Get started** and **Try with a demo student** (loads Case A instantly from `src/lib/demo-data.ts`, no API call).

**`/onboarding` — User Onboarding** (multi-step form, animated):
1. Basics: name, degree, branch, year, college (optional)
2. Interests: clickable chips (AI, Web, Mobile, Data, Cloud, Cybersecurity, Design/UI, Game Dev, DevOps, Problem Solving, Research) + custom
3. Skills: chips + custom input, each with a 1–5 self-rating slider; experience level
4. Goal: target role (dropdown of ~12 roles) or "Not sure"; hours/week slider (2–30); timeline (4/8/12/16/24 weeks)

**`/careers` — Career Exploration** — `POST /api/careers` → top 3 `CareerRec` with fit score ring, `whyYou`, what they do, core skills, first step, starter project. "Choose this path" sets `selectedRole`. If goal was a specific role, include it and say honestly how well it fits. Below: a static browsable grid of ~12 tech roles (`src/lib/roles.ts`: title, one-liner, core skills) so students can explore beyond the top 3.

**`/assess` — Skill Assessment** — `POST /api/quiz` → 12 MCQs across the 4 most important skills for the selected role, difficulty adjusted to the student's self-ratings. One question per card, progress bar, instant feedback + explanation. Grade client-side → `verifiedSkills` (0–5 per skill). Show a **"Claimed vs Verified"** bar chart. Allow "Skip quiz — use my self-ratings".

**`/gaps` — AI Skill-Gap Analysis** — `POST /api/gap` (profile + selected role + verified skills) → `GapReport`. Show readiness score (big animated ring), recharts **radar chart: current vs required**, strengths list, gap cards grouped by status with priority badges and `why`, key gap, next step. CTA "Generate my roadmap".

**`/roadmap` — Personalised Learning Roadmap** — `POST /api/roadmap` (profile + gap report) → `Roadmap`. Phase timeline (vertical, animated), expandable weeks, task checkboxes with type icon, est hours, and two resource links built from `resourceQuery` (YouTube search, Google search). Milestone badge per phase.
- **Adaptive re-plan (key innovation):** button "I'm behind / ahead — re-plan" opens a small dialog (current week, free-text note e.g. "found SQL hard"). `POST /api/replan` with profile, gap, roadmap, completed task ids, current week, note → returns a new roadmap that **keeps completed tasks, rebalances the remaining weeks**, and adds a one-line `changeSummary` shown as a toast/banner.

**`/projects` — Project Recommendations** — `POST /api/projects` → 3 `ProjectIdea`s (Beginner / Intermediate / Stretch) that target the student's **high-priority gaps**. Show features, stack, steps, est hours, `whyYou`, and a copyable **resume bullet**. "Add to roadmap" appends a build task.

**`/dashboard` — Progress Tracking** — computed client-side, no AI needed except one card:
- Overall roadmap % complete, tasks done / total, hours completed, current week, streak (days with activity)
- **Live skill radar:** completing tasks raises that skill's current level toward required (proportional to its tasks completed) — the radar and readiness score animate as tasks are ticked. This is the "adaptability" demo moment.
- Next 3 tasks to do, milestones reached
- "AI coach insight" card: `POST /api/insight` (profile + progress summary) → 2–3 sentence personalised nudge + one suggested action.

**`/interview` — Interview Preparation** — pick type (Technical / HR / Project discussion). `POST /api/interview` `{mode:"questions"}` → 5 role- and level-specific questions (reference their projects/skills). Student types an answer → `{mode:"evaluate"}` → score /10, what was good, what to improve, a model answer. Also a static prep checklist per role (resume, GitHub, DSA basics, mock interviews).

**Stretch (only if everything above works and I say so):** `/match` — paste an internship job description → match %, matched vs missing skills, "Add missing skills to my roadmap".

---

## 6. Design system

- Navy base: background `#0A1628`, surface `#102341`, raised `#16305A`, border `#1F3A66`; accent blue `#3B82F6` / `#60A5FA`; success `#34D399`, warning `#FBBF24`, danger `#F87171`; text `#E6EDF7`, muted `#94A3B8`.
- Font: Inter via `next/font`. Rounded-2xl cards, soft shadows, generous spacing, max-width container.
- Motion: framer-motion fade/slide-up on page enter (staggered cards), animated number counters and progress rings, smooth checkbox ticks. Keep it subtle and fast (≤300 ms).
- Fully responsive; must look clean at 1440px (demo recording) and on mobile.

---

## 7. Phases (stop after each)

Phase split by agent:
- **Phase 1** — Brain: lib + careers/gap/roadmap API routes + `/careers` `/gaps` `/roadmap` `/dashboard` + demo data. Face: design system + Navbar + layout + `/` landing + `/onboarding` (writes `profile` to the store, then routes to `/careers`).
- **Phase 2** — Brain: `/api/quiz`, `/api/projects`, `/api/replan`, `/api/insight`, live skill radar + readiness math. Face: `/assess` quiz UI, `/projects`, JourneyStepper, ErrorState wired on every page.
- **Phase 3** — Brain: `/api/interview` + bug fixes. Face: `/interview` page, then full browser QA of every flow at 1440px and mobile; write bugs into `NOTES.md`.
- **Phase 4** — Brain: README. Face: screenshots into `docs/screenshots/`.

Original full-scope description:

**Phase 1 — Core flow (target: ~1h40m).** AI layer + types + store + landing + onboarding + `/careers` + `/gaps` (using self-ratings) + `/roadmap` with checkboxes + `/dashboard` (progress %, radar, next tasks). Demo data for Case A + "Try demo" button. Test with Cases A, B, C. Acceptance: I can go from landing → onboarding → careers → gaps → roadmap → tick tasks → dashboard updates, both with real AI and with demo data.

**Phase 2 — Depth (target: ~1h20m).** `/assess` quiz feeding verified skills into the gap analysis, `/projects`, adaptive re-plan, AI insight card, journey stepper, error/retry/demo fallback everywhere.

**Phase 3 — Interview + polish (target: ~50m).** `/interview`, empty states, loading skeletons, mobile pass, "Reset" in settings, favicon + page titles, remove console errors. Fix any layout bugs.

**Phase 4 — README (target: ~20m).** Write `README.md` with:
1. Title + one-line pitch + badges
2. **Demo video** section at the very top: `[▶ Watch the demo](GOOGLE_DRIVE_LINK_HERE)` placeholder + `Live app: VERCEL_LINK_HERE` placeholder
3. The problem (3 lines) and our solution (5 lines)
4. Features list mapped to the 7 mission points (with screenshots placeholders in `docs/screenshots/`)
5. **How AI is used** — table: feature → API route → what the model does → how it's personalised
6. Architecture — a Mermaid diagram (browser → Next.js route handlers → Gemini; localStorage state)
7. Tech stack
8. Setup: `git clone`, `npm install`, copy `.env.example` → `.env.local`, add a free key from Google AI Studio, `npm run dev`, open localhost:3000. Mention "Try with a demo student" works without a key.
9. **AI tools & third-party services used** — Google Gemini API (model name), Next.js, Vercel, and the AI coding assistants used during development (state honestly).
10. Future scope (5 bullets), Team

---

## 8. Rules

- Small, working increments. Run `npm run build` before every commit. Fix all TypeScript errors — no `any` escapes unless unavoidable.
- Do not add auth, a database, or extra services.
- Do not commit secrets. Do not log the API key.
- Keep AI calls fast: concise prompts, ask for compact JSON, temperature 0.4–0.7.
- When you finish a phase, give me: what changed, how to test it (exact clicks), and anything I need to do manually.

Start with **your part of Phase 1** now (check section 0 for which agent you are).
