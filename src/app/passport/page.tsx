"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  PlayCircle,
} from "lucide-react";
import {
  effectiveSkills,
  liveReadiness,
  liveSkills,
  progressSummary,
} from "@/lib/progress";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import {
  AILoadingState,
  Button,
  Card,
  ProgressRing,
  useToast,
} from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

type PassportSkillBar = {
  skill: string;
  current: number; // 0–5
  verifiedTick?: number; // 0–5
};

export default function PassportPage() {
  const { toast } = useToast();
  const hydrated = useHasHydrated();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const jdMatch = useSkillSetu((s) => s.jdMatch);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const [downloading, setDownloading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleUseDemo = () => {
    loadDemo();
    toast("Loaded demo student (Case A) Career Passport.", "success");
  };

  if (!hydrated) {
    return (
      <AILoadingState
        title="Loading Career Passport"
        messages={["Preparing your shareable card…"]}
        cards={1}
      />
    );
  }

  if (!profile) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Career Passport
          </h1>
          <Card className="max-w-xl space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">
              Create your profile first
            </h2>
            <p className="text-[15px] text-muted">
              Your Career Passport turns your readiness score, verified skills, and roadmap
              progress into a shareable LinkedIn card.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/onboarding">
                <Button
                  variant="primary"
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Go to onboarding
                </Button>
              </Link>
              <Button
                variant="secondary"
                onClick={handleUseDemo}
                icon={<PlayCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              >
                Try with a demo student
              </Button>
            </div>
          </Card>
        </div>
      </PageTransition>
    );
  }

  const targetRole = selectedRole ?? (profile.goal !== "Not sure" ? profile.goal : "Tech Career");
  const summary = progressSummary(roadmap, activity);
  const live = liveSkills(gap, roadmap);
  const readiness = gap ? liveReadiness(gap, live) : Math.max(summary.percent, 35);

  const merged = effectiveSkills(profile.skills, verifiedSkills);
  const skillBars: PassportSkillBar[] =
    live.length > 0
      ? live.slice(0, 5).map((s) => {
          const match = merged.find((m) => m.name.toLowerCase() === s.skill.toLowerCase());
          return {
            skill: s.skill,
            current: s.current,
            verifiedTick: match?.verifiedLevel ?? s.required,
          };
        })
      : merged.slice(0, 5).map((s) => ({
          skill: s.name,
          current: s.verifiedLevel ?? s.selfLevel,
          verifiedTick: s.verifiedLevel,
        }));

  const currentWk = String(summary.currentWeek || 1).padStart(2, "0");
  const totalWk = String(summary.totalWeeks || profile.timelineWeeks).padStart(2, "0");
  const jdText = jdMatch ? `${jdMatch.matchPercent}% JD match` : "JD match ready";
  const statsLine = `WK ${currentWk}/${totalWk} · ${summary.percent}% roadmap · ${summary.streakDays}-day streak · ${jdText}`;

  const collegeLine = [profile.college, `${profile.degree} ${profile.branch}`, profile.year]
    .filter(Boolean)
    .join(" · ");

  const shareText = `I'm ${readiness}% job-ready for ${targetRole} — here's my ${profile.timelineWeeks}-week plan on SkillSetu! (${summary.percent}% roadmap complete, ${summary.streakDays}-day streak)`;

  const handleExport = async (mode: "linkedin" | "github" | "normal") => {
    if (!cardRef.current) return;
    setMenuOpen(false);
    setDownloading(true);
    try {
      const options =
        mode === "linkedin"
          ? {
              pixelRatio: 1,
              width: 1200,
              height: 630,
              canvasWidth: 1200,
              canvasHeight: 627,
              backgroundColor: "#FFFFFF",
              cacheBust: true,
            }
          : mode === "github"
            ? {
                pixelRatio: 1,
                width: 1200,
                height: 630,
                canvasWidth: 1280,
                canvasHeight: 640,
                backgroundColor: "#FFFFFF",
                cacheBust: true,
              }
            : {
                pixelRatio: 2,
                width: 1200,
                height: 630,
                backgroundColor: "#FFFFFF",
                cacheBust: true,
              };

      const dataUrl = await toPng(cardRef.current, options);
      const link = document.createElement("a");
      link.download =
        mode === "linkedin"
          ? "skillsetu-passport-linkedin.png"
          : mode === "github"
            ? "skillsetu-passport-github.png"
            : "skillsetu-passport.png";
      link.href = dataUrl;
      link.click();

      if (mode === "linkedin") {
        toast("Saved, now post it on LinkedIn", "success");
      } else if (mode === "github") {
        await navigator.clipboard
          .writeText("![SkillSetu Career Passport](./skillsetu-passport.png)")
          .catch(() => {});
        toast("Saved, add it to your GitHub README", "success");
      } else {
        toast("Saved full-quality PNG", "success");
      }
    } catch {
      toast("Could not export PNG. Please try again.", "error");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast("LinkedIn share text copied!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Could not copy automatically.", "warning");
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header + actions */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Career Passport
            </h1>
            <p className="text-[15px] text-muted">
              Export a crisp 1200×630 snapshot of your progress to share on LinkedIn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={handleCopyShare}
              icon={
                copied ? (
                  <Check className="h-[18px] w-[18px] text-success" strokeWidth={1.75} />
                ) : (
                  <Copy className="h-[18px] w-[18px]" strokeWidth={1.75} />
                )
              }
            >
              {copied ? "Copied" : "Copy share text"}
            </Button>
            <div ref={menuRef} className="relative">
              <Button
                variant="primary"
                loading={downloading}
                onClick={() => setMenuOpen((v) => !v)}
                icon={<Download className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              >
                <span>Download</span>
                <ChevronDown className="h-4 w-4 ml-0.5" strokeWidth={1.75} />
              </Button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-[10px] border border-border bg-surface p-1.5 shadow-nudge z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("linkedin")}
                    className="flex w-full flex-col items-start rounded-[8px] px-3 py-2 text-left hover:bg-subtle-bg transition-colors cursor-pointer"
                  >
                    <span className="text-[14px] font-medium text-on-surface">LinkedIn</span>
                    <span className="font-mono text-[11px] text-muted">
                      1200×627 · LinkedIn post PNG
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("github")}
                    className="flex w-full flex-col items-start rounded-[8px] px-3 py-2 text-left hover:bg-subtle-bg transition-colors cursor-pointer"
                  >
                    <span className="text-[14px] font-medium text-on-surface">GitHub</span>
                    <span className="font-mono text-[11px] text-muted">
                      1280×640 · Banner + README markdown
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("normal")}
                    className="flex w-full flex-col items-start rounded-[8px] px-3 py-2 text-left hover:bg-subtle-bg transition-colors cursor-pointer"
                  >
                    <span className="text-[14px] font-medium text-on-surface">Normal download</span>
                    <span className="font-mono text-[11px] text-muted">
                      Full-quality PNG at 2x
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable wrapper so 1200x630 never causes page overflow on 390px */}
        <div className="overflow-x-auto pb-2">
          <div
            ref={cardRef}
            style={{ width: 1200, height: 630 }}
            className="relative mx-auto rounded-[10px] border border-border bg-surface p-12 flex flex-col justify-between select-none"
          >
            {/* Top bar */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-muted">
                  SKILLSETU CAREER PASSPORT
                </span>
                <p className="font-hand text-[28px] leading-none text-secondary">
                  built with SkillSetu
                </p>
              </div>
              <Image
                src="/illustrations/grad-cap.svg"
                alt="Graduation cap"
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 object-contain"
              />
            </div>

            {/* Middle content */}
            <div className="grid grid-cols-12 gap-10 items-center">
              {/* Left: Name + College + Target Role */}
              <div className="col-span-6 space-y-4">
                <h2 className="font-display text-[58px] leading-[0.88] tracking-[-0.025em] text-on-surface uppercase break-words">
                  {profile.name}
                </h2>
                <div className="space-y-1">
                  <p className="text-[18px] font-medium text-on-surface">
                    Target: <span className="text-secondary">{targetRole}</span>
                  </p>
                  <p className="text-[15px] text-muted">{collegeLine}</p>
                </div>
              </div>

              {/* Right: Readiness ring + 5 skill bars */}
              <div className="col-span-6 flex items-center gap-8">
                <div className="shrink-0 flex flex-col items-center">
                  <ProgressRing
                    value={readiness}
                    size={140}
                    strokeWidth={11}
                    color="#36C5F0"
                    sublabel="Readiness"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  {skillBars.map((bar) => {
                    const currentPct = Math.min(100, Math.max(0, (bar.current / 5) * 100));
                    const tickPct =
                      bar.verifiedTick !== undefined
                        ? Math.min(100, Math.max(0, (bar.verifiedTick / 5) * 100))
                        : null;
                    return (
                      <div key={bar.skill} className="space-y-1">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-on-surface truncate pr-2">
                            {bar.skill}
                          </span>
                          <span className="font-mono text-[12px] text-muted">
                            {bar.current}/5
                          </span>
                        </div>
                        <div className="relative h-2.5 w-full rounded-full bg-subtle-bg border border-border">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${currentPct}%` }}
                          />
                          {tickPct !== null && (
                            <span
                              title="Verified / target level"
                              className="absolute top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-secondary"
                              style={{ left: `calc(${tickPct}% - 1.5px)` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex items-center gap-4 pt-1 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-primary" />
                      Current
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-[3px] rounded-full bg-secondary" />
                      Verified / Target
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom bar: DM Mono stats + Wordmark */}
            <div className="flex items-center justify-between border-t border-border pt-5">
              <p className="font-mono text-[15px] font-medium text-on-surface">
                {statsLine}
              </p>
              <span className="text-[18px] font-semibold tracking-tight text-on-surface">
                SkillSetu
              </span>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

