"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Dumbbell,
  FolderGit2,
  Hammer,
  Map,
  MessageSquare,
  Target,
  UserCheck,
} from "lucide-react";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import { Badge, Button, Card, ProgressRing, useToast } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Share where you are",
    desc: "Enter your degree, interests, current skills, and weekly hours in under two minutes.",
  },
  {
    num: "02",
    title: "Verify skills & gaps",
    desc: "Take a quick role-specific quiz and see your exact skill gaps on a live readiness radar.",
  },
  {
    num: "03",
    title: "Follow your weekly plan",
    desc: "Tick off tasks, build gap-closing projects, and practise interviews as your score climbs.",
  },
];

const FEATURES = [
  {
    icon: Compass,
    title: "Role matching with reasons",
    desc: "Get 3 career paths tailored to your background, each explaining why it fits you.",
  },
  {
    icon: Target,
    title: "Claimed vs verified gaps",
    desc: "Compare your self-ratings against quiz results and target role benchmarks.",
  },
  {
    icon: Map,
    title: "Adaptive weekly roadmap",
    desc: "Fits inside your hours/week and rebalances remaining weeks if you fall behind.",
  },
  {
    icon: FolderGit2,
    title: "Projects & mock interviews",
    desc: "Build portfolio projects with resume bullets and get scored feedback on answers.",
  },
];

const PREVIEW_TASKS = [
  {
    title: "Review Python data structures & list comprehensions",
    type: "learn" as const,
    hours: "2h",
    done: true,
  },
  {
    title: "Practise 10 probability & statistics problems",
    type: "practice" as const,
    hours: "3h",
    done: false,
  },
  {
    title: "Build a clean exploratory data notebook on IPL data",
    type: "build" as const,
    hours: "4h",
    done: false,
  },
];

function PreviewRadar() {
  // 5-axis static SVG radar: Python, Stats, SQL, ML, Git
  // Required (#0443B5 dashed) vs Current (#36C5F0 20% fill + stroke)
  return (
    <svg viewBox="0 0 220 200" className="w-full max-w-[220px] mx-auto" aria-label="Skill radar preview">
      {/* Grid rings */}
      {[28, 52, 76].map((r) => (
        <polygon
          key={r}
          points={[0, 1, 2, 3, 4]
            .map((i) => {
              const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
              return `${110 + r * Math.cos(angle)},${102 + r * Math.sin(angle)}`;
            })
            .join(" ")}
          fill="none"
          stroke="#E6E7E9"
          strokeWidth="1"
        />
      ))}
      {/* Axes */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        return (
          <line
            key={i}
            x1="110"
            y1="102"
            x2={110 + 76 * Math.cos(angle)}
            y2={102 + 76 * Math.sin(angle)}
            stroke="#E6E7E9"
            strokeWidth="1"
          />
        );
      })}
      {/* Required level (#0443B5 dashed) */}
      <polygon
        points="110,36 176,81 151,158 72,155 44,81"
        fill="none"
        stroke="#0443B5"
        strokeWidth="1.75"
        strokeDasharray="4 3"
      />
      {/* Current level (#36C5F0 20% fill + stroke) */}
      <polygon
        points="110,48 144,91 128,128 84,132 72,90"
        fill="rgba(54, 197, 240, 0.2)"
        stroke="#36C5F0"
        strokeWidth="2"
      />
      {/* Axis labels */}
      <text x="110" y="16" textAnchor="middle" className="fill-[#5B5F66] text-[10px] font-medium">
        Python
      </text>
      <text x="194" y="78" textAnchor="start" className="fill-[#5B5F66] text-[10px] font-medium">
        Stats
      </text>
      <text x="160" y="182" textAnchor="middle" className="fill-[#5B5F66] text-[10px] font-medium">
        ML
      </text>
      <text x="60" y="182" textAnchor="middle" className="fill-[#5B5F66] text-[10px] font-medium">
        SQL
      </text>
      <text x="26" y="78" textAnchor="end" className="fill-[#5B5F66] text-[10px] font-medium">
        Git
      </text>
    </svg>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const handleTryDemo = () => {
    loadDemo();
    toast("Loaded demo student (Case A: B.Tech CSE 2nd year).", "success");
    router.push("/dashboard");
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-[100px] py-12 sm:py-20 space-y-20 sm:space-y-24">
        {/* Hero: 2-column on desktop (copy left, product preview right) */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-hand text-[32px] leading-[1.2] tracking-[-0.03em] text-[var(--secondary)]">
              a plan built around you
            </p>

            <h1 className="font-display text-[56px] sm:text-[80px] xl:text-[104px] text-[var(--ink)]">
              FROM CONFUSED
              <br />
              TO CAREER-READY.
            </h1>

            <p className="max-w-xl text-[18px] leading-[1.6] text-[var(--muted)]">
              SkillSetu turns your degree, interests, and weekly hours into a clear tech career
              direction, verified skill-gap radar, and week-by-week roadmap.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link href="/onboarding">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Get started
                </Button>
              </Link>

              <Button
                variant="secondary"
                size="lg"
                onClick={handleTryDemo}
                className="w-full sm:w-auto"
                icon={<UserCheck className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              >
                Try with a demo student
              </Button>
            </div>

            {hydrated && profile && (
              <div>
                <Link
                  href="/dashboard"
                  className="text-[14px] font-medium text-[var(--secondary)] hover:underline"
                >
                  Continue as {profile.name} →
                </Link>
              </div>
            )}
          </div>

          {/* Real product preview card on the right */}
          <div className="lg:col-span-5" aria-label="Product preview">
            <Card variant="elevated" padding="md" className="bg-[var(--surface)] space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                    LIVE PREVIEW · CASE A
                  </span>
                  <h2 className="text-[16px] font-semibold text-[var(--ink)]">
                    AI/ML Engineer · 12 wks
                  </h2>
                </div>
                <Badge variant="accent">B.Tech CSE</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="flex flex-col items-center text-center space-y-1.5">
                  <ProgressRing value={62} size={100} strokeWidth={8} sublabel="Readiness" />
                  <p className="text-[12px] text-[var(--muted)]">
                    Strong in Python
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <PreviewRadar />
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                      Now
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-2.5 border-t-2 border-dashed border-[var(--secondary)]" />
                      Req
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[var(--ink)]">Up next</h3>
                  <span className="font-mono text-[11px] text-[var(--muted)]">WK 01</span>
                </div>
                <div className="space-y-1.5">
                  {PREVIEW_TASKS.map((t) => {
                    const Icon =
                      t.type === "learn" ? BookOpen : t.type === "practice" ? Dumbbell : Hammer;
                    return (
                      <div
                        key={t.title}
                        className="flex items-center gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] px-3 py-2"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                            t.done
                              ? "bg-[var(--success-bg)] border-[#C5EBD3] text-[var(--success)]"
                              : "bg-[var(--surface)] border-[var(--border)]"
                          }`}
                        >
                          {t.done && <Check className="h-3 w-3" strokeWidth={2} />}
                        </span>
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" strokeWidth={1.75} />
                        <span
                          className={`flex-1 truncate text-[13px] ${
                            t.done ? "line-through text-[var(--muted)]" : "text-[var(--ink)]"
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--muted)]">
                          {t.hours}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* 3-step How it works */}
        <section className="space-y-8">
          <h2 className="font-display text-[36px] sm:text-[64px] text-[var(--ink)]">
            HOW IT WORKS
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04, ease: "easeOut" }}
              >
                <Card className="h-full space-y-3">
                  <span className="font-mono-num text-[40px] font-medium leading-none text-[var(--ink)]">
                    {step.num}
                  </span>
                  <h3 className="text-[16px] font-semibold text-[var(--ink)]">{step.title}</h3>
                  <p className="text-[15px] text-[var(--muted)]">{step.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 4-feature grid */}
        <section className="space-y-8">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--ink)]">
            Built for how students actually learn
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04, ease: "easeOut" }}
                >
                  <Card variant="interactive" className="h-full space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--subtle-bg)] border border-[var(--border)] text-[var(--ink)]">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </div>
                    <h3 className="text-[16px] font-semibold text-[var(--ink)]">{feat.title}</h3>
                    <p className="text-[14px] text-[var(--muted)]">{feat.desc}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Simple footer */}
        <footer className="border-t border-[var(--border)] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--muted)]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--ink)]">SkillSetu</span>
            <span>·</span>
            <span>AI Career Copilot for Students</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/onboarding" className="hover:text-[var(--ink)] transition-colors">
              Onboarding
            </Link>
            <Link href="/careers" className="hover:text-[var(--ink)] transition-colors">
              Careers
            </Link>
            <Link href="/dashboard" className="hover:text-[var(--ink)] transition-colors">
              Dashboard
            </Link>
            <Link href="/interview" className="hover:text-[var(--ink)] transition-colors flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
              Interview
            </Link>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
