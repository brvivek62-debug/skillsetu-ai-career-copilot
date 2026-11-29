"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Dumbbell,
  Hammer,
  MessageSquare,
  PlayCircle,
} from "lucide-react";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import { Badge, Button, Card, ProgressRing, useToast } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const HOW_IT_WORKS = [
  {
    num: "01",
    icon: "/illustrations/compass.svg",
    title: "Discover careers",
    desc: "Match your degree, interests, and weekly hours to 3 best-fit tech roles.",
  },
  {
    num: "02",
    icon: "/illustrations/target.svg",
    title: "Find your skill gaps",
    desc: "Verify your levels with a quick quiz and see exact gaps on your radar.",
  },
  {
    num: "03",
    icon: "/illustrations/roadmap-flag.svg",
    title: "Get your weekly roadmap",
    desc: "Follow a week-by-week plan tuned to your schedule with curated resources.",
  },
  {
    num: "04",
    icon: "/illustrations/trophy.svg",
    title: "Track progress",
    desc: "Tick off tasks, watch your readiness climb, and build real portfolio proof.",
  },
];

const FEATURES = [
  {
    icon: "/illustrations/laptop-code.svg",
    title: "AI skill quiz",
    desc: "12 role-specific questions calibrated to your self-ratings with instant explanations.",
  },
  {
    icon: "/illustrations/books.svg",
    title: "Projects for your portfolio",
    desc: "Beginner, intermediate, and stretch builds with copyable resume bullets.",
  },
  {
    icon: "/illustrations/interview-chat.svg",
    title: "Mock interviews",
    desc: "Practise technical, HR, and project rounds with scored feedback and model answers.",
  },
  {
    icon: "/illustrations/grad-cap.svg",
    title: "Resume autofill",
    desc: "Drop your PDF resume on step 1 to prefill your education, skills, and interests.",
  },
  {
    icon: "/illustrations/target.svg",
    title: "Job-description match",
    desc: "Paste any internship JD to see your match % and add missing skills to your plan.",
  },
  {
    icon: "/illustrations/roadmap-flag.svg",
    title: "Adaptive re-plan",
    desc: "Falling behind or moving fast? Rebalance remaining weeks while keeping done tasks.",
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
    title: "Build an exploratory data notebook on IPL data",
    type: "build" as const,
    hours: "4h",
    done: false,
  },
];

function PreviewRadar() {
  return (
    <svg viewBox="0 0 220 200" className="w-full max-w-[168px] mx-auto" aria-label="Skill radar preview">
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
      <polygon
        points="110,36 176,81 151,158 72,155 44,81"
        fill="none"
        stroke="#0443B5"
        strokeWidth="1.75"
        strokeDasharray="4 3"
      />
      <polygon
        points="110,48 144,91 128,128 84,132 72,90"
        fill="rgba(54, 197, 240, 0.2)"
        stroke="#36C5F0"
        strokeWidth="2"
      />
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
        {/* Hero: left copy + right layered hero-bridge.svg & product preview card */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-hand text-[32px] leading-[1.2] tracking-[-0.03em] text-[var(--secondary)]">
              a plan built around you
            </p>

            <h1 className="font-display text-[56px] sm:text-[80px] xl:text-[100px] text-[var(--ink)]">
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
                icon={<PlayCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />}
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

          {/* Right: large hero-bridge.svg with product-preview card overlapping bottom-right */}
          <div className="lg:col-span-6" aria-label="Product preview">
            <div className="relative lg:pb-16 lg:pr-4">
              <div className="rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] p-4 sm:p-6">
                <Image
                  src="/illustrations/hero-bridge.svg"
                  alt="SkillSetu bridge from current skills to career readiness"
                  width={560}
                  height={360}
                  priority
                  className="w-full h-auto"
                />
              </div>

              <Card
                variant="elevated"
                padding="md"
                className="mt-4 lg:mt-0 lg:w-[82%] lg:ml-auto lg:-mt-24 relative z-10 bg-[var(--surface)] shadow-nudge space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      LIVE PREVIEW · CASE A
                    </span>
                    <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                      AI/ML Engineer · 12 wks
                    </h2>
                  </div>
                  <Badge variant="accent">B.Tech CSE</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 items-center">
                  <div className="flex flex-col items-center text-center space-y-1">
                    <ProgressRing value={62} size={88} strokeWidth={8} sublabel="Readiness" />
                    <p className="text-[11px] text-[var(--muted)]">Strong in Python</p>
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

                <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-semibold text-[var(--ink)]">Up next</h3>
                    <span className="font-mono text-[11px] text-[var(--muted)]">WK 01</span>
                  </div>
                  {PREVIEW_TASKS.map((t) => {
                    const Icon =
                      t.type === "learn" ? BookOpen : t.type === "practice" ? Dumbbell : Hammer;
                    return (
                      <div
                        key={t.title}
                        className="flex items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] px-2.5 py-1.5"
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
                          className={`flex-1 truncate text-[12px] ${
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
              </Card>
            </div>
          </div>
        </section>

        {/* How it works: 01 / 02 / 03 / 04 */}
        <section className="space-y-8">
          <h2 className="font-display text-[36px] sm:text-[64px] text-[var(--ink)]">
            HOW IT WORKS
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.25, delay: idx * 0.04, ease: "easeOut" }}
              >
                <Card className="h-full space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[40px] font-medium leading-none text-[var(--ink)]">
                      {step.num}
                    </span>
                    <Image
                      src={step.icon}
                      alt={step.title}
                      width={44}
                      height={44}
                      className="h-11 w-11 object-contain"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[16px] font-semibold text-[var(--ink)]">{step.title}</h3>
                    <p className="text-[14px] text-[var(--muted)]">{step.desc}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 6-card feature grid */}
        <section className="space-y-8">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--ink)]">
            Everything you need from first profile to interview day
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.25, delay: idx * 0.04, ease: "easeOut" }}
              >
                <Card variant="interactive" className="h-full space-y-4">
                  <Image
                    src={feat.icon}
                    alt={feat.title}
                    width={56}
                    height={56}
                    className="h-14 w-14 object-contain"
                  />
                  <div className="space-y-1.5">
                    <h3 className="text-[16px] font-semibold text-[var(--ink)]">{feat.title}</h3>
                    <p className="text-[14px] text-[var(--muted)]">{feat.desc}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats strip in DM Mono */}
        <section aria-label="Platform highlights">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] px-6 py-5 text-center">
            <p className="font-mono text-[14px] sm:text-[16px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              7 career tools · 12-week plans · 1 personal roadmap
            </p>
          </div>
        </section>

        {/* Final CTA band */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 sm:p-10">
              <div className="flex items-center gap-5">
                <Image
                  src="/illustrations/grad-cap.svg"
                  alt="Graduation cap"
                  width={64}
                  height={64}
                  className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 object-contain"
                />
                <h2 className="font-display text-[36px] sm:text-[52px] text-[var(--ink)]">
                  YOUR PLAN STARTS TODAY.
                </h2>
              </div>

              <Link href="/onboarding" className="shrink-0">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full md:w-auto"
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Get started
                </Button>
              </Link>
            </Card>
          </motion.div>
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
            <Link
              href="/interview"
              className="hover:text-[var(--ink)] transition-colors flex items-center gap-1"
            >
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
              Interview
            </Link>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
