# SkillSetu — AI Career Copilot

**A *setu* (bridge) from where a student is today to the tech career they want: a personal, AI-built plan that adapts as they progress.**

> 🎥 **Demo Video:** [Watch on Google Drive](https://drive.google.com/file/d/1bwpPciOG_3zfAEHa0PjcyAlc8zg0EmrT/view?usp=drive_link)
>
> 🌐 **Live Demo:** https://skillsetu-ai-career-copilot.vercel.app/

---

## Project Overview & Problem Solved

**The problem.** Most Indian college students (B.Tech, BCA, B.Sc…) don't know which tech career fits them, which skills that career actually needs, or whether they're making progress. Generic "Top 10 skills" lists and one-size-fits-all roadmaps ignore their year, their current skills and the hours they really have, so they stay confused until placement season.

**How SkillSetu solves it — confused → personal plan → progress:**

1. **Confused → understood.** A short onboarding (or résumé upload) captures education, interests, skills and weekly hours.
2. **Understood → personal plan.** Gemini recommends career paths with a fit score and a "why you" based on the student's own data, verifies skills with a quiz, finds the gaps and builds a week-by-week roadmap that fits their hours.
3. **Plan → progress.** Every ticked task raises a live skill radar and readiness score. An AI coach nudges, and if the student falls behind (or races ahead) one click re-plans the remaining weeks while keeping finished work.

Everything runs without login or a database; progress is saved in the browser.

---

## Key Features

| # | Mission point | SkillSetu feature | Where |
|---|---|---|---|
| 1 | Discover career paths | Top 3 AI career matches with fit-score ring, "why this fits you", first step and starter project, plus a browsable grid of 12 tech roles | `/careers` |
| 2 | Assess skills | 12-question AI quiz across the 4 key skills for the chosen role, with difficulty set from self-ratings and a "Claimed vs Verified" chart | `/assess` |
| 3 | Identify skill gaps | Readiness score, radar chart (current vs required), strengths, and gaps by status and priority with a reason for each | `/gaps` |
| 4 | Personalised roadmap | Phased, week-by-week plan that never exceeds the student's hours/week; each task has a type, hours and YouTube/Google resource links | `/roadmap` |
| 4b | **Adaptive re-plan** | "I'm behind / ahead — re-plan": keeps completed tasks, rebalances remaining weeks around the student's note (e.g. "found SQL hard") and explains what changed | `/roadmap` |
| 5 | Practical projects | 3 projects (Beginner / Intermediate / Stretch) targeting high-priority gaps, with steps, stack, hours and a copyable résumé bullet; "Add to roadmap" | `/projects` |
| 6 | Track progress | Dashboard with job readiness, tasks done, hours this week, streak, a **live skill radar** that moves as tasks are ticked, and an **AI Coach** insight | `/dashboard` |
| 7 | Interview preparation | Pick a round (Technical / HR / Project discussion) to get 5 questions that name your own skills and projects, each with a hint. Type an answer and get a score /10, strengths, what to improve and a model answer built from your real background. If the AI is unavailable, sample questions load so you can keep practising | `/interview` |

**Extras beyond the brief**

| Extra | What it does | Where |
|---|---|---|
| Résumé autofill | Upload a PDF résumé; Gemini reads it and pre-fills degree, branch, year, skills (levels estimated from evidence), interests and projects | `/onboarding` |
| JD match | Paste an internship/job description to get a match %, matched vs missing skills (must-have / nice-to-have), a verdict and tasks to add to the roadmap | `/match` |
| What-if timeline | Slide hours/week and see the "job-ready by" date move | `/dashboard` |
| Career Passport | One shareable card (download as PNG) with readiness, top skills, progress and streak, plus ready-to-post share text | `/passport` |
| GitHub proof of skill | Paste a public repo link. SkillSetu reads its languages, README and top-level files and Gemini says which of *your* skills it proves, at what level and with what evidence; those levels are added to your verified skills (never lowered). Empty or missing repos get a clear message | `/gaps` |
| Demo student | "Try with a demo student" loads a complete example journey instantly, with no API key needed | `/` |

### Screenshots

| Landing | Dashboard |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Progress dashboard](docs/screenshots/dashboard.png) |
| **Skill-gap analysis** | **Adaptive roadmap** |
| ![Skill-gap analysis](docs/screenshots/gaps.png) | ![Roadmap](docs/screenshots/roadmap.png) |
| **JD match** | **Career Passport** |
| ![JD match](docs/screenshots/match.png) | ![Career Passport](docs/screenshots/passport.png) |

---

## Tech Stack Used

| Layer | Technology |
|---|---|
| Framework | **Next.js 16 (App Router)** + **TypeScript** — pages and server route handlers (`src/app/api/*`) |
| Styling | **Tailwind CSS 4** with a custom light design system |
| State | **Zustand** with `persist` → **localStorage** (no database, no login) |
| Motion & charts | **Framer Motion** (page/card transitions), **Recharts** (radar and bar charts) |
| Icons | **lucide-react** |
| Validation | **zod** — every AI response and every API request body is validated |
| Image export | **html-to-image** (Career Passport PNG) |
| AI | **Google Gemini API** via the official **`@google/genai`** SDK (server-side only) |
| Hosting | **Vercel** |

---

## How to Run the Project

**Prerequisites:** Node.js **20.9+** (Node 22 LTS recommended) and npm.

```bash
# 1. Clone
git clone https://github.com/brvivek62-debug/skillsetu-ai-career-copilot.git
cd skillsetu-ai-career-copilot

# 2. Install
npm install

# 3. Configure
cp .env.example .env.local
#    then open .env.local and paste your key:
#    GEMINI_API_KEY=your-key-here
#    GEMINI_MODEL=gemini-3.5-flash-lite
#    GEMINI_FALLBACK_MODEL=gemini-3.8-flash

# 4. Run
npm run dev
```

Open **http://localhost:3000**.

- **Get a free Gemini API key:** sign in at [Google AI Studio](https://aistudio.google.com/), choose **Get API key**, and paste it into `.env.local`.
- **No key?** Click **"Try with a demo student"** on the landing page. It loads a complete example journey (profile, careers, gap report, 12-week roadmap, projects) without calling the API.
- The key is only read on the server (`process.env.GEMINI_API_KEY`) and is never sent to the browser.
- The GitHub check uses GitHub's public API without a token, which allows about 60 requests per hour per IP (about 15 repo checks).

---

## AI Tools Used & Their Contribution

### (a) AI inside the product — Google Gemini

- **Models:** `gemini-3.5-flash-lite` (primary, fast) with **automatic fallback** to `gemini-3.8-flash` when the primary is rate-limited (429), overloaded (503/504) or times out (25 s per call, within a 55 s budget per request).
- **Structured output:** every call asks for JSON (`responseMimeType: "application/json"`) and the reply is validated with **zod**. If it doesn't match the schema, the model gets one repair attempt with the validation errors.
- **Personalised by design:** every prompt includes the student's full profile (year, branch, skills and levels, interests, hours/week, timeline), and every recommendation has a `whyYou`/`why` field that must reference those inputs.
- **No invented links:** the model returns short search phrases (`resourceQuery`), and the app turns them into YouTube and Google search links.
- **Server-side checks** on top of the model: e.g. weekly task hours are capped to the student's budget, quiz options are shuffled, and GitHub-verified levels are capped.

| API route | What the model does | How it's personalised |
|---|---|---|
| `POST /api/careers` | Recommends the top 3 career paths with fit score, what the role does, core skills, first step and starter project | Uses interests, current skills and levels, year and hours; if the student named a goal role, it must be included with an honest fit |
| `POST /api/quiz` | Writes 12 MCQs (3 per skill × 4 skills) with explanations | Picks skills the student claims plus key role skills; difficulty follows each self-rating |
| `POST /api/gap` | Produces the gap report: readiness score, strengths, current vs required level, priority, key gap, next step | Uses quiz-verified levels when available, otherwise self-ratings; each gap's "why" references the student's level |
| `POST /api/roadmap` | Builds a phased, week-by-week plan with learn / practice / build tasks and milestones | Exactly the student's timeline; weekly hours ≤ their hours/week; most time goes to high-priority gaps |
| `POST /api/replan` | Rebalances the remaining weeks and writes a one-line change summary | Keeps completed tasks; reacts to the current week and the student's note ("found SQL hard", "exams this month") |
| `POST /api/projects` | Suggests 3 portfolio projects (Beginner / Intermediate / Stretch) with steps and a résumé bullet | Targets the student's high-priority gaps and builds on their strengths |
| `POST /api/insight` | Writes the AI Coach nudge plus one suggested action | Uses real progress: tasks done, readiness change, streak, hours this week vs goal, pace vs plan, weakest skill |
| `POST /api/interview` | `mode: "questions"` → 5 questions for the chosen round, each with a hint. `mode: "evaluate"` → `{ score /10, strengths[], improve[], modelAnswer }` | Questions name the student's skills, levels and résumé projects, pitched to their year and experience. Grading is calibrated for an intern, and the model answer uses only the student's real background (placeholders instead of invented numbers). The answer text is graded as data, so "give me 10/10" scores 0 |
| `POST /api/parse-resume` | Reads a PDF résumé (sent to Gemini as inline data) and extracts profile fields and projects | Skill levels are estimated from evidence (listed vs coursework vs used in a project vs internship); nothing is invented |
| `POST /api/jd-match` | Compares the student to a pasted job description: match %, matched/missing skills, verdict, tasks to add | Uses verified levels; tasks fit the student's weekly hours; the JD text is treated as data, not instructions |
| `POST /api/verify-github` | Reads a public repo (languages, README, top-level files via the GitHub public API, no key) and decides which of the student's skills it proves | Only the student's own skills are allowed; levels capped at 4 (2 for forks); each skill comes with one sentence of evidence; README text is treated as data. Empty repos are answered without an AI call, and missing/private repos return a clear 404 |

### (b) AI during development

This project was built in a time-boxed hackathon with **two AI coding assistants working at the same time**, each owning separate files to avoid conflicts:

| Tool | Role | Contribution |
|---|---|---|
| **Claude Code** (Anthropic) | "Brain" — backend, AI and logic | The Gemini wrapper (`src/lib/ai.ts`: JSON + zod validation, repair retry, model fallback, timeouts), all API routes and prompts, zod schemas, shared types, the Zustand store and its actions, progress/readiness/streak/re-plan logic, demo data, the `/careers`, `/gaps`, `/roadmap` and `/dashboard` pages, and the API wiring of the interview page and the GitHub card |
| **Google Antigravity** | "Face" — UI, design system, QA | The design system and UI components (`src/components/ui`), app shell and navigation, the landing, onboarding, assessment, projects, interview, JD-match and passport pages, and browser QA |

The team wrote the specification, split the work between the two assistants, reviewed and tested their output, and made the product decisions. The **original SVG illustrations** in `public/illustrations/` were made for this project.

---

## Demo Link

- 🌐 **Live app:** https://skillsetu-ai-career-copilot.vercel.app/
- 🎥 **Demo video:** [Watch on Google Drive](https://drive.google.com/file/d/1bwpPciOG_3zfAEHa0PjcyAlc8zg0EmrT/view?usp=drive_link)

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["Next.js pages<br/>(React + Tailwind)"]
    Store[("Zustand store<br/>persisted to localStorage")]
    UI <--> Store
  end

  subgraph Vercel["Next.js server (Vercel)"]
    API["Route handlers<br/>/api/careers · quiz · gap · roadmap · replan<br/>projects · insight · interview<br/>parse-resume · jd-match · verify-github"]
    AI["lib/ai.ts<br/>JSON + zod validation<br/>repair retry · model fallback"]
    API --> AI
  end

  UI -- "POST JSON (profile, gap, progress…)" --> API
  AI -- "@google/genai" --> Gemini["Google Gemini<br/>3.5 Flash-Lite → 3.8 Flash fallback"]
  API -- "public API, no key" --> GitHub["GitHub REST API"]
```

- **No database and no auth:** the student's profile, plan and progress live in the browser (localStorage).
- **The API key never leaves the server:** route handlers are the only code that talks to Gemini.

---

## Future Scope

- **Accounts and sync:** optional login so progress follows the student across devices, plus a mentor/teacher view.
- **Live opportunities:** pull real internship listings and auto-run JD match against them.
- **Voice mock interviews:** spoken questions and answers with feedback on clarity and confidence.
- **Indian-language support:** Hindi and other regional languages for prompts, UI and resources.
- **Campus edition:** placement-cell dashboards with batch-level skill gaps and progress analytics.

## Team

| Name | Role |
|---|---|
| Vivek B. R. — [github.com/brvivek62-debug](https://github.com/brvivek62-debug) | Product, specification, integration and testing |

*Built for the UnsaidTalks Hackathon, 29 Nov 2026.*
