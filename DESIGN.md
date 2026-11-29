---
version: alpha
name: Nudge
description: "Light interface measured from nudge-folio.framer.website: Flux Variable type with Inter Display, vivid cyan accents, flat surfaces and 10px corners."
colors:
  background: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#111212"
  on-background: "#111212"
  primary: "#36C5F0"
  on-primary: "#111212"
  secondary: "#0443B5"
  tertiary: "#BD0000"
typography:
  headline-display:
    fontFamily: Flux Variable
    fontSize: 150px
    fontWeight: 1000
    lineHeight: 0.8
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Flux Variable
    fontSize: 120px
    fontWeight: 1000
    lineHeight: 0.8
    letterSpacing: -0.025em
  headline-md:
    fontFamily: Inter Display
    fontSize: 68px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.03em
  headline-sm:
    fontFamily: Inter Display
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.03em
  title-lg:
    fontFamily: Just Me Again Down Here
    fontSize: 32px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.03em
  body-md:
    fontFamily: sans-serif
    fontSize: 12px
    fontWeight: 400
  label-md:
    fontFamily: Inter Display
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.4
  code:
    fontFamily: DM Mono
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.03em
  headline-display-mobile:
    fontFamily: Flux Variable
    fontSize: 80px
    fontWeight: 1000
    lineHeight: 0.8
    letterSpacing: -0.025em
  headline-lg-mobile:
    fontFamily: Flux Variable
    fontSize: 56px
    fontWeight: 1000
    lineHeight: 0.8
    letterSpacing: -0.025em
  headline-md-mobile:
    fontFamily: Inter Display
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.03em
rounded:
  md: 10px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
  gutter: 8px
  margin: 100px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: 0px
    padding: 16px
    height: 48px
---

# Nudge Design System

## Overview

Nudge describes itself as: “Nudge is a bold, personality-driven portfolio template for product designers who want to stand out. Built for storytelling, not just showcasing.” The interface is light, built on **White (#FFFFFF)** with **Charcoal (#111212)** text, and **Vivid Cyan (#36C5F0)** as the main accent.

Type is set in **Flux Variable** and **Inter Display**, with **DM Mono** for code. Headlines run large with tight negative tracking; body text is 12px. Depth comes from soft drop shadows. Corners are mostly 10px.

Measured from [nudge-folio.framer.website](https://nudge-folio.framer.website/) on November 14, 2026 at 1440×900 and 390×844 from 224 rendered elements. Values are computed styles from the live page, not the original source files.

## Colors

The palette has 6 roles.

- **White (#FFFFFF):** Page background, seen 8 times. Token `background`.
- **Charcoal (#111212):** Primary text and headings, seen 87 times. Token `on-surface`.
- **Vivid Cyan (#36C5F0):** Primary buttons and calls to action, seen 4 times. Token `primary`.
- **Charcoal (#111212):** Text and icons on primary. Token `on-primary`.
- **Dark Blue (#0443B5):** Accent on large areas. Token `secondary`.
- **Dark Red (#BD0000):** Accent on large areas. Token `tertiary`.

## Typography

**Flux Variable**, **Inter Display**, **Just Me Again Down Here**, **sans-serif** and **DM Mono** (monospace) share the interface. Fallback stack: `Flux Variable, sans-serif`. Other loaded fonts: Geist Mono.

- **headline-display:** Flux Variable 150px at weight 1000, line height 0.8, tracking -0.025em, uppercase (80px on mobile). Page title (h1).
- **headline-lg:** Flux Variable 120px at weight 1000, line height 0.8, tracking -0.025em, uppercase (56px on mobile). Section headings (h2).
- **headline-md:** Inter Display 68px at weight 500, line height 1.1, tracking -0.03em (32px on mobile). Sub-section headings.
- **headline-sm:** Inter Display 40px at weight 500, line height 1.2, tracking -0.03em. Card and feature titles.
- **title-lg:** Just Me Again Down Here 32px at weight 400, line height 1.2, tracking -0.03em. Small titles.
- **body-md:** sans-serif 12px at weight 400. Body text.
- **label-md:** Inter Display 16px at weight 500, line height 1.4. Buttons, navigation and labels.
- **code:** DM Mono 16px at weight 500, line height 1, tracking -0.03em. Code and technical values.

## Layout

Spacing is mostly on a 4px grid (88% of measured values), with some off-grid steps. Match the measured scale rather than rounding everything.

- **Scale:** sm 8px, md 16px, lg 24px.
- **Gaps:** 8px is the most common gap in flex and grid layouts.
- **Page margin:** 100px on each side of full-width sections.
- **Breakpoints:** 809px, 809.98px, 810px, 1199px, 1199.98px.

## Elevation & Depth

Raised elements use soft drop shadows. The most used recipes:

- `rgba(0, 0, 0, 0.07) 0px 0.602187px 2.77006px -1.25px, rgba(0, 0, 0, 0.06) 0px 2.28853px 10.5273px -2.5px, rgba(0, 0, 0, 0.03) 0px 10px 46px -3.75px`

## Shapes

Most elements use 10px corners. Measured radii, most used first:

- **md (10px):** 4 elements.

## Components

Measured from the rendered page. Token values reference the tokens above.

- **button-primary (“HOME”):** #36C5F0 fill, #111212 text, 12px/400, padding 16px.

## Do's and Don'ts

- Do use #FFFFFF for the page.
- Do reserve #36C5F0 for primary actions and key highlights.
- Do set headlines in Flux Variable with tight tracking (-0.025em).
- Do reuse the measured spacing steps (8px, 16px, 24px).
- Do use 10px corners on most elements.
- Don't introduce new font families beyond Flux Variable, Inter Display, Just Me Again Down Here, sans-serif and DM Mono.
- Don't use #36C5F0 for large backgrounds or body text.
- Don't make interface transitions slower than 0.25s.

## Motion

Interface transitions are quick: 0.25s, 0.001s.

- **Easing:** `ease`.

Generated by [Sitepeel](https://sitepeel.dev/design-md/nudge-folio.framer.website/), the free DESIGN.md generator (engine 2026.10.29+f0c146f7cdfd).

---
---

# SkillSetu adaptation of Nudge (BINDING for both agents — overrides MASTER_PROMPT.md section 6)

The Nudge tokens above (white, charcoal, vivid cyan, dark blue, 10px corners, flat surfaces, soft shadow, fast 0.25s motion) are **the visual identity of SkillSetu**. Nudge was measured from a *portfolio landing page*, so the rules below adapt it for a *working product* (forms, dashboards, charts). Where this section conflicts with the measured values above, **this section wins**.

## A. Fonts (load with `next/font`)
- **Display (landing hero + page titles only):** `Flux Variable` if available locally; otherwise fallback **`Archivo Black`** from Google Fonts (uppercase, weight 900, tracking -0.025em, line-height 0.85). Never use display type inside cards, forms or tables.
- **UI + headings:** **`Inter`** (Google Fonts, use as "Inter Display" equivalent) — weights 400/500/600.
- **Hand-written accent:** **`Just Me Again Down Here`** (Google Fonts) — max one short phrase per screen (e.g. a scribbled note "start here →" next to the first task, "you!" next to the readiness ring). This is what makes it feel human and student-friendly. Never for body text.
- **Mono:** **`DM Mono`** — numbers in stats, week labels ("WK 01–03"), hours, scores.

## B. Type scale for the app (replaces the 12px body)
| Role | Font | Size / weight / lh |
|---|---|---|
| Landing hero | Display | 120px desktop / 56px mobile, uppercase, lh 0.85 |
| Landing section heading | Display | 64px / 36px mobile, uppercase |
| Page title (inside app) | Inter | 36px / 500 / 1.1, tracking -0.03em |
| Section title | Inter | 22px / 500 / 1.2, tracking -0.02em |
| Card title | Inter | 16px / 600 |
| **Body** | Inter | **15px** / 400 / 1.6 (12px is too small for a product) |
| Label / button | Inter | 14px / 500 |
| Caption | Inter | 13px / 400, colour `#5B5F66` |
| Stat number | DM Mono | 40px / 500 |

## C. Extra colour roles needed for a product (keep the Nudge palette, add these)
| Token | Hex | Use |
|---|---|---|
| `muted` | `#5B5F66` | secondary text |
| `subtle-bg` | `#F5F6F7` | page sections, input background, hover |
| `border` | `#E6E7E9` | 1px card borders |
| `primary` | `#36C5F0` | primary buttons (charcoal text on cyan), active nav, progress fills |
| `primary-soft` | `#E6F7FD` | selected chips, active nav background |
| `secondary` | `#0443B5` | links, "required level" in charts, focused inputs |
| `success` | `#16A34A` on `#E8F7EE` | done / strong skill |
| `warning` | `#D97706` on `#FEF3E2` | partial skill, streaks |
| `danger` (= `tertiary`) | `#BD0000` on `#FDECEC` | missing skill, errors |
Status colours always = tinted background + coloured text, never solid bright blocks. Cyan is never used for text on white (contrast) — use `secondary` for text links.

## D. Shape, depth, motion
- Cards: white, 1px `border`, **10px radius**, Nudge soft shadow (the recipe above) only on hover/dialogs.
- Buttons: **10px radius** (override Nudge's 0px for consistency), height 44px, padding 0 18px. Primary = cyan fill + charcoal text; secondary = white + 1px border; ghost = text only.
- Chips/badges: full pill.
- Spacing: Nudge's 8 / 16 / 24 scale + 32 / 48 / 64. Page side margin 100px on landing desktop, 32px inside the app, 16px mobile.
- Motion: 0.25s `ease`, fade + 8px slide on page enter, 40ms card stagger, numbers count up, progress bars fill. No bounce, no parallax. Respect `prefers-reduced-motion`.

## E. Do NOT (the "vibe-coded" tells)
- No gradients, glows, glassmorphism, dark-mode-neon, purple.
- No emoji icons — `lucide-react` only, 18px, stroke 1.75, charcoal or muted.
- No generic slogans ("Unlock your potential", "Powered by AI ✨").
- No random card sizes/paddings/radii; no generic spinners — use skeletons shaped like the real content with one line of status text ("Reading your profile…", "Matching you to roles…").
- Only one primary (cyan) button per screen.

## F. Layout
- **Landing (personality-driven, Nudge style):** huge uppercase display headline left-aligned — "FROM CONFUSED / TO CAREER-READY." — with a handwritten note in Just Me Again Down Here ("a plan built around *you*"). Subline in Inter 18px. Buttons: "Get started" (cyan) + "Try with a demo student" (secondary). Below: a real product preview card (dashboard snapshot: readiness ring 62%, radar, next 3 tasks), a 3-step "How it works" row with big DM Mono numbers 01 / 02 / 03, a 4-feature grid, simple footer. Lots of white space.
- **App shell:** left sidebar 240px on white with right border; "SkillSetu" wordmark in Inter 600; nav items with lucide icons (Dashboard, Careers, Skills, Roadmap, Projects, Interview); active item = `primary-soft` bg + charcoal text; bottom: initials avatar + name + target role. Content area on `subtle-bg` `#F5F6F7` with white cards. Mobile: bottom tab bar.
- **Onboarding:** centered 560px white card on `subtle-bg`, step label in DM Mono ("STEP 02 / 04"), thin cyan progress bar on top, Back / Continue at the bottom.

## G. Screen notes
- **Careers:** 3 cards, fit-score ring (cyan), role in Inter 22px, "Why this fits you" 2 lines using their data, skill chips, "Choose this path". Best match gets a small handwritten "best match ↓" note above the card.
- **Gaps:** radar chart — current = cyan fill 20% + cyan stroke, required = dark blue `#0443B5` dashed stroke. Gap rows: skill · current→required bar · status badge · priority · why.
- **Roadmap:** vertical timeline, phase headers with DM Mono "WK 01–03", milestone badge, task rows with checkbox, lucide type icon (BookOpen / Dumbbell / Hammer), hours in DM Mono, resource links as ghost buttons.
- **Dashboard:** 4 stat cards (Job readiness %, Tasks done, Hours this week, Streak with lucide `Flame` in warning colour), then radar + "Up next" list, then AI Coach card (left 3px cyan border, lucide `Sparkles` — the only place that icon appears).
- **Copy tone:** short, specific, second-person, honest. "You're strong in Python. Your biggest gap is Statistics — start there this week."

## H. Done checklist for every screen
- [ ] Only tokens from this file, no ad-hoc hex
- [ ] One cyan primary button
- [ ] Loading (skeleton), empty and error states
- [ ] Looks right at 1440px and 390px
- [ ] Student's own name/data visible
- [ ] Text contrast passes (no cyan text on white)
