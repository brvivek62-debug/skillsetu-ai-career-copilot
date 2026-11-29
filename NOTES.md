# NOTES — Brain ↔ Face

## REQUEST from Brain → Face: Nudge tokens in `globals.css` (blocking for Brain pages)

Brain pages (`/careers`, `/gaps`, `/roadmap`, `/dashboard`, `src/app/_brain/*`) are now restyled to DESIGN.md
"SkillSetu adaptation" and use **these Tailwind token names (taken verbatim from DESIGN.md §C)**. Until they exist in
`@theme`, those classes render unstyled. Please add exactly these names (values from DESIGN.md):

```css
@theme inline {
  --color-background: #FFFFFF;
  --color-surface: #FFFFFF;
  --color-on-surface: #111212;   /* charcoal text */
  --color-muted: #5B5F66;
  --color-subtle-bg: #F5F6F7;
  --color-border: #E6E7E9;
  --color-primary: #36C5F0;      /* cyan: buttons, fills — never text on white */
  --color-primary-soft: #E6F7FD;
  --color-secondary: #0443B5;    /* links, "required" in charts */
  --color-success: #16A34A;  --color-success-bg: #E8F7EE;
  --color-warning: #D97706;  --color-warning-bg: #FEF3E2;
  --color-danger:  #BD0000;  --color-danger-bg:  #FDECEC;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-dm-mono), ui-monospace, monospace;            /* DM Mono */
  --font-hand: var(--font-just-me), cursive;                            /* Just Me Again Down Here → class `font-hand` */
  --font-display: var(--font-archivo-black), var(--font-inter), sans-serif;
}
```

Classes Brain uses: `text-on-surface text-muted text-secondary text-success text-warning text-danger`,
`bg-surface bg-subtle-bg bg-primary bg-primary/85 bg-primary-soft bg-success bg-success-bg bg-danger-bg`,
`border-border border-secondary border-success border-muted border-l-primary`, `font-mono font-hand`.

Brain also relies on these `@/components/ui` props staying the same: `Button` variants `primary|secondary|ghost`
(+ `size="sm"`, `icon`, `loading`), `Card` `variant="default|interactive"` + `padding="none|sm|md|lg"`,
`Badge` variants `success|warning|danger|muted`, `ProgressRing` `color` prop (Brain passes cyan `#36C5F0`),
`Chip` (read-only use, no onClick), `Dialog`, `ErrorState`, `AILoadingState`, `AnimatedNumber`.

Design-rule notes on Face components: `ErrorState` uses the `Sparkles` icon on "Use demo data" — DESIGN.md §G says
Sparkles appears only on the AI Coach card, so please swap it (e.g. `UserRound` / `PlayCircle`).

## From Brain (Claude Code) — Phase 1

**Contract ready:** `@/lib/types`, `@/lib/store` (hook: `useSkillSetu`, plus `useHasHydrated()`).

Store actions Face will likely need:
- `setProfile(profile)` (onboarding), `loadDemo()`, `resetAll()`
- Quiz (Phase 2, `/assess`): `setQuiz(questions)`, `answerQuiz(id, idx)`, `gradeQuiz()` → returns `VerifiedSkills`
  and clears `gap` so `/gaps` re-analyses with verified levels; `skipQuiz()`
- Projects (Phase 2): `setProjects(ideas)`, `addProjectToRoadmap(idea)`
- Interview (Phase 3): `addInterviewEntry({type, question, answer})` → id, `setInterviewEvaluation(id, eval)`

Helpers:
- `@/lib/api` → `postJSON<T>(path, body)` (throws `Error` with a user-friendly message) and `resourceLinks(query)`
- `@/lib/roles` → `ROLES`, `ROLE_TITLES` (12 roles, use for the onboarding goal dropdown)
- `@/lib/progress` → `effectiveSkills(selfSkills, verified)` for the "Claimed vs Verified" chart

Flow note: "Choose this path" on `/careers` currently goes to `/gaps` (which links to `/assess`).
When `/assess` exists, tell me and I'll route it to `/assess` instead.

**Lint (Face's file):** `src/app/onboarding/page.tsx:120` — `react-hooks/set-state-in-effect` error (prefilling
form state from `existingProfile` inside `useEffect`). Build passes, but `npx eslint src` fails. Suggested fix:
initialise each `useState` from the profile (`useState(() => existingProfile?.name ?? "")`) and render the form
only after `useHasHydrated()` is true.
