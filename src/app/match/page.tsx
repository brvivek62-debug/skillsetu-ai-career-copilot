"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  PlayCircle,
  Plus,
} from "lucide-react";
import { postJSON } from "@/lib/api";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { JDMatchResult } from "@/lib/types";
import {
  AILoadingState,
  Badge,
  Button,
  Card,
  Chip,
  ErrorState,
  ProgressRing,
  useToast,
} from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const MATCH_LOADING_MESSAGES = [
  "Reading the job description…",
  "Comparing requirements against your verified skills…",
  "Identifying missing skills and practice tasks…",
];

const SAMPLE_JD = `Software Engineering Intern — Backend / AI
Requirements:
- Strong Python fundamentals and REST API experience (FastAPI or Flask)
- Working knowledge of SQL databases and data modeling
- Familiarity with Git, Docker, and writing unit tests
- Bonus: Pandas, scikit-learn, or basic LLM integration`;

const DEMO_MATCH_RESULT: JDMatchResult = {
  matchPercent: 68,
  roleTitle: "Software Engineering Intern — Backend / AI",
  matchedSkills: ["Python", "Basic Maths"],
  missingSkills: [
    {
      skill: "FastAPI / REST APIs",
      importance: "must-have",
      why: "The role builds Python backend services and expects hands-on API routing.",
    },
    {
      skill: "SQL",
      importance: "must-have",
      why: "Required for querying and modeling application data.",
    },
    {
      skill: "Git & Unit Testing",
      importance: "must-have",
      why: "Standard workflow requirement for shipping internship code safely.",
    },
    {
      skill: "Docker",
      importance: "nice-to-have",
      why: "Helpful for packaging services, though learnable in a weekend.",
    },
  ],
  verdict:
    "Good Python foundation, but you need REST APIs, SQL, and Git testing before applying.",
  tasksToAdd: [
    {
      id: "jd-demo-1",
      title: "Build a 3-endpoint REST API with FastAPI",
      type: "build",
      estHours: 3,
      skill: "FastAPI / REST APIs",
      resourceQuery: "FastAPI crash course Python REST API",
      done: false,
    },
    {
      id: "jd-demo-2",
      title: "Practise 15 SQL SELECT, JOIN, and GROUP BY queries",
      type: "practice",
      estHours: 2.5,
      skill: "SQL",
      resourceQuery: "SQLBolt interactive SQL tutorial",
      done: false,
    },
    {
      id: "jd-demo-3",
      title: "Write pytest unit tests for your FastAPI endpoints",
      type: "practice",
      estHours: 2,
      skill: "Git & Unit Testing",
      resourceQuery: "pytest FastAPI testing tutorial",
      done: false,
    },
    {
      id: "jd-demo-4",
      title: "Containerise your Python API with a Dockerfile",
      type: "learn",
      estHours: 2,
      skill: "Docker",
      resourceQuery: "Docker for Python beginners tutorial",
      done: false,
    },
  ],
};

export default function MatchPage() {
  const router = useRouter();
  const { toast } = useToast();
  const hydrated = useHasHydrated();

  const profile = useSkillSetu((s) => s.profile);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const setRoadmap = useSkillSetu((s) => s.setRoadmap);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JDMatchResult | null>(null);
  const [addedToRoadmap, setAddedToRoadmap] = useState(false);

  const handleAnalyze = async () => {
    if (!profile) return;
    if (jobDescription.trim().length < 20) {
      toast("Paste a full job description (at least 20 characters).", "warning");
      return;
    }
    setLoading(true);
    setError(null);
    setAddedToRoadmap(false);
    try {
      const res = await postJSON<JDMatchResult>("/api/jd-match", {
        profile,
        verifiedSkills,
        jobDescription: jobDescription.trim(),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't analyze that job description.");
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemo = () => {
    if (!profile) loadDemo();
    setJobDescription(SAMPLE_JD);
    setResult(DEMO_MATCH_RESULT);
    setError(null);
    setAddedToRoadmap(false);
    toast("Loaded sample internship JD match.", "success");
  };

  const handleAddMissingSkills = () => {
    if (!result) return;
    if (!roadmap) {
      toast("Generate your roadmap first, then add missing skills.", "warning");
      router.push("/roadmap");
      return;
    }
    const weeks = roadmap.phases.flatMap((p) => p.weeks);
    if (weeks.length === 0) return;

    // Prefer Week 3 if it exists and has open work, else first open week, else last week
    const week3 = weeks.find((w) => w.week === 3);
    const target =
      week3 ?? weeks.find((w) => w.tasks.some((t) => !t.done)) ?? weeks[weeks.length - 1];

    const updatedRoadmap = {
      ...roadmap,
      phases: roadmap.phases.map((p) => ({
        ...p,
        weeks: p.weeks.map((w) =>
          w.week === target.week
            ? { ...w, tasks: [...w.tasks, ...result.tasksToAdd] }
            : w,
        ),
      })),
    };

    const count = result.tasksToAdd.length;
    setRoadmap(
      updatedRoadmap,
      `Added ${count} JD-match tasks for ${result.roleTitle} to Week ${target.week}.`,
    );
    setAddedToRoadmap(true);
    toast(`${count} tasks added to Week ${target.week}`, "success");
  };

  if (!hydrated) {
    return (
      <AILoadingState title="Loading JD matcher" messages={["Restoring your session…"]} cards={2} />
    );
  }

  if (!profile) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Job description match
          </h1>
          <Card className="max-w-xl space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">Create your profile first</h2>
            <p className="text-[15px] text-muted">
              We compare internship job descriptions against your profile and verified skills.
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

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Job description match
            </h1>
            <p className="text-[15px] text-muted">
              Paste an internship or job description to see how {profile.name}&apos;s skills stack up.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setJobDescription(SAMPLE_JD)}
            icon={<Briefcase className="h-[16px] w-[16px]" strokeWidth={1.75} />}
          >
            Load sample JD
          </Button>
        </div>

        {/* Input card */}
        <Card className="space-y-4">
          <label htmlFor="jd-input" className="block text-[14px] font-medium text-on-surface">
            Paste job description
          </label>
          <textarea
            id="jd-input"
            rows={7}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste requirements, responsibilities, and preferred skills from LinkedIn, Internshala, or a company careers page…"
            className="w-full rounded-[10px] border border-border bg-subtle-bg p-4 text-[15px] text-on-surface placeholder-muted/70 focus:border-secondary focus:bg-surface focus:outline-none transition-colors"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[12px] text-muted">
              {jobDescription.trim().length} chars
            </span>
            <Button
              variant="primary"
              loading={loading}
              onClick={handleAnalyze}
              icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            >
              Analyze match
            </Button>
          </div>
        </Card>

        {loading && (
          <AILoadingState title="Analyzing match" messages={MATCH_LOADING_MESSAGES} cards={2} />
        )}

        {error && !loading && (
          <ErrorState
            title="Couldn't analyze job description"
            message={error}
            onRetry={handleAnalyze}
            onUseDemo={handleUseDemo}
          />
        )}

        {result && !loading && (
          <div className="space-y-6">
            {/* Overview + Match Ring */}
            <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <ProgressRing
                  value={result.matchPercent}
                  size={104}
                  strokeWidth={9}
                  color="#36C5F0"
                  sublabel="Match"
                />
                <div className="space-y-1.5">
                  <h2 className="text-[22px] font-medium tracking-[-0.02em] text-on-surface">
                    {result.roleTitle}
                  </h2>
                  <p className="text-[15px] text-muted max-w-xl">{result.verdict}</p>
                </div>
              </div>

              <div className="shrink-0">
                <Button
                  variant="secondary"
                  disabled={addedToRoadmap || result.tasksToAdd.length === 0}
                  onClick={handleAddMissingSkills}
                  icon={
                    addedToRoadmap ? (
                      <Check className="h-[18px] w-[18px] text-success" strokeWidth={1.75} />
                    ) : (
                      <Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    )
                  }
                >
                  {addedToRoadmap
                    ? "Added to roadmap"
                    : "Add missing skills to my roadmap"}
                </Button>
              </div>
            </Card>

            {/* Matched vs Missing skills */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-on-surface">Matched skills</h3>
                  <Badge variant="success">{result.matchedSkills.length} matched</Badge>
                </div>
                {result.matchedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {result.matchedSkills.map((sk) => (
                      <Chip
                        key={sk}
                        label={sk}
                        selected
                        className="border-[#C5EBD3] bg-success-bg text-success"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-[14px] text-muted">
                    No direct skill matches yet—check the missing skills to start building them.
                  </p>
                )}
              </Card>

              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-on-surface">Missing skills</h3>
                  <Badge variant="danger">{result.missingSkills.length} to close</Badge>
                </div>
                <div className="space-y-3">
                  {result.missingSkills.map((m) => (
                    <div
                      key={m.skill}
                      className="rounded-[10px] border border-border bg-subtle-bg p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-on-surface">{m.skill}</span>
                        <Badge variant={m.importance === "must-have" ? "danger" : "warning"}>
                          {m.importance}
                        </Badge>
                      </div>
                      <p className="text-[13px] text-muted">{m.why}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Tasks preview */}
            {result.tasksToAdd.length > 0 && (
              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-on-surface">
                    Suggested catch-up tasks ({result.tasksToAdd.length})
                  </h3>
                  <span className="font-mono text-[12px] text-muted">
                    {result.tasksToAdd.reduce((s, t) => s + t.estHours, 0)}h total
                  </span>
                </div>
                <div className="space-y-2">
                  {result.tasksToAdd.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-subtle-bg px-4 py-2.5 text-[14px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-muted shrink-0" strokeWidth={1.75} />
                        <span className="text-on-surface">{t.title}</span>
                      </div>
                      <span className="font-mono text-[12px] text-muted shrink-0">
                        {t.estHours}h
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

