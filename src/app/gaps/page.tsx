"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CircleCheck, ClipboardCheck, Flag, GitBranch, RefreshCw, Target } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToast } from "@/components/ui/Toast";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { AILoadingState } from "@/components/ui/Skeleton";
import { postJSON } from "@/lib/api";
import { withArticle } from "@/lib/text";
import { skillMatches } from "@/lib/progress";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { GapReport, GithubSkillEvidence, GithubVerifyResult, SkillGap } from "@/lib/types";
import { useAICall } from "@/lib/use-ai-call";
import { caption, cardTitle, HandNote, NeedStep, PageHeader, sectionTitle } from "../_brain/NeedStep";
import { CHART, SkillRadar } from "../_brain/SkillRadar";

const STATUS: Record<SkillGap["status"], { label: string; variant: BadgeVariant }> = {
  missing: { label: "Missing", variant: "danger" },
  partial: { label: "Partial", variant: "warning" },
  strong: { label: "Strong", variant: "success" },
};
const STATUS_ORDER = { missing: 0, partial: 1, strong: 2 } as const;
/** Public example repo offered when a check fails (a real repo, so the result is genuine). */
const DEMO_REPO_URL = "https://github.com/vercel/next-learn";
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

function LevelBar({ current, required }: { current: number; required: number }) {
  return (
    <div>
      <div className="relative h-2 rounded-full bg-subtle-bg">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${(current / 5) * 100}%` }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
        <div className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-secondary" style={{ left: `calc(${(required / 5) * 100}% - 1px)` }} />
      </div>
      <p className="mt-1 font-mono text-[13px] text-muted">{current} → {required} / 5</p>
    </div>
  );
}

export default function GapsPage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const gap = useSkillSetu((s) => s.gap);
  const setGap = useSkillSetu((s) => s.setGap);

  const [repoUrl, setRepoUrl] = useState("");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghResults, setGhResults] = useState<GithubSkillEvidence[]>([]);
  const [ghSummary, setGhSummary] = useState<string | null>(null);
  const applyVerifiedSkills = useSkillSetu((s) => s.applyVerifiedSkills);
  const { toast } = useToast();

  const applyVerified = (items: GithubSkillEvidence[], source: string) => {
    // Store action: only raises verified levels, returns what actually went up.
    const raised = applyVerifiedSkills(items, source);
    // Reflect raised levels in the current gap report right away (radar + rows), without a new AI call.
    if (gap && raised.length) {
      const updatedGaps = gap.gaps.map((g) => {
        const hit = raised.find((r) => skillMatches(r.skill, g.skill));
        if (!hit || hit.to <= g.currentLevel) return g;
        const status: SkillGap["status"] =
          hit.to >= g.requiredLevel ? "strong" : hit.to <= 1 ? "missing" : "partial";
        return { ...g, currentLevel: hit.to, status };
      });
      setGap({ ...gap, gaps: updatedGaps });
    }
    toast(
      raised.length
        ? `Verified ${raised.map((r) => `${r.skill} → ${r.to}/5`).join(", ")}`
        : "No new levels — you're already verified at these levels or higher.",
      raised.length ? "success" : "info",
    );
  };

  const handleVerifyGithub = async () => {
    if (!repoUrl.trim() || !profile || !selectedRole) return;
    setGhLoading(true);
    setGhError(null);
    setGhSummary(null);
    setGhResults([]);
    try {
      const res = await postJSON<GithubVerifyResult>("/api/verify-github", {
        repoUrl: repoUrl.trim(),
        profile,
        verifiedSkills,
      });
      if (res.repo.isEmpty) {
        // Empty repo: nothing to verify — show it as an error state with the server's explanation.
        setGhError(res.summary);
        return;
      }
      setGhResults(res.verifiedSkills);
      setGhSummary(res.summary);
      if (res.verifiedSkills.length > 0) applyVerified(res.verifiedSkills, `github:${res.repo.fullName}`);
    } catch (err) {
      // 404 / private repo, bad URL, rate limit, network: the API returns a friendly message.
      setGhError(err instanceof Error ? err.message : "Couldn't verify that GitHub repository.");
    } finally {
      setGhLoading(false);
    }
  };

  const needsGap = hydrated && !!profile && !!selectedRole && (!gap || gap.role !== selectedRole);
  const { loading, error, run } = useAICall(async () => {
    if (!profile || !selectedRole) return;
    setGap(await postJSON<GapReport>("/api/gap", { profile, selectedRole, verifiedSkills }));
  }, needsGap);

  if (!hydrated) return <AILoadingState title="Loading" messages={["Loading your profile…"]} />;
  if (!profile)
    return <NeedStep title="First, tell us about you" message="We need your profile to find your skill gaps." href="/onboarding" cta="Build my profile" />;
  if (!selectedRole)
    return <NeedStep title="Pick a career path first" message="Choose a target role so we can compare your skills with what it needs." href="/careers" cta="See my career matches" />;

  const usedQuiz = Object.keys(verifiedSkills).length > 0;
  const ready = gap && gap.role === selectedRole && !loading;
  const rows = ready
    ? [...gap.gaps].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    : [];

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Step 04 / 05 · Skill gaps"
        title={`You vs. ${selectedRole}`}
        subtitle={
          usedQuiz ? (
            "Based on your quiz results."
          ) : (
            <>
              Based on your self-ratings.{" "}
              <Link href="/assess" className="text-secondary underline-offset-2 hover:underline">Take the skills quiz</Link> for a more accurate picture.
            </>
          )
        }
        actions={
          ready && (
            <Button variant="ghost" size="sm" onClick={run} icon={<RefreshCw size={18} strokeWidth={1.75} />}>Re-analyse</Button>
          )
        }
      />

      {error && !loading ? (
        <ErrorState title="We couldn't analyse your skill gaps" message={error} onRetry={run} />
      ) : !ready ? (
        <AILoadingState cards={3} messages={["Reading your skills…", `Checking what ${withArticle(selectedRole)} needs…`, "Comparing your levels…"]} />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="flex flex-col items-center text-center lg:col-span-2">
              <div className="relative">
                <ProgressRing value={gap.readinessScore} size={160} strokeWidth={12} sublabel="ready" color={CHART.current} />
                <HandNote className="absolute -right-10 top-2 rotate-[-8deg]">you!</HandNote>
              </div>
              <p className={`mt-4 ${cardTitle}`}>Internship readiness for {gap.role}</p>
              <p className="mt-2 text-[15px] leading-[1.6] text-muted">{gap.summary}</p>
              <div className="mt-4 w-full rounded-[10px] bg-danger-bg p-4 text-left">
                <p className="flex items-center gap-2 text-sm font-medium text-danger">
                  <Target size={18} strokeWidth={1.75} />Your biggest gap
                </p>
                <p className="mt-1 text-[15px] leading-[1.5]">{gap.keyGap}</p>
              </div>
            </Card>
            <Card className="lg:col-span-3">
              <h2 className={cardTitle}>Current vs required</h2>
              <p className={caption}>Skill level 0–5</p>
              <SkillRadar data={gap.gaps.map((g) => ({ skill: g.skill, current: g.currentLevel, required: g.requiredLevel }))} />
            </Card>
          </div>

          {gap.strengths.length > 0 && (
            <Card>
              <h2 className={`flex items-center gap-2 ${cardTitle}`}>
                <CircleCheck size={18} strokeWidth={1.75} className="text-success" />You&apos;re already strong in
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {gap.strengths.map((s) => (
                  <li key={s} className="rounded-[10px] bg-success-bg px-3 py-2 text-[15px] leading-[1.5]">{s}</li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className={`flex items-center gap-2 ${cardTitle}`}>
                <GitBranch size={18} strokeWidth={1.75} className="text-muted" />
                Prove a skill with GitHub
              </h2>
              <span className={caption}>Verify from real code</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/project-repo"
                className="flex-1 rounded-[10px] border border-border bg-subtle-bg px-3.5 py-2.5 text-[14px] text-on-surface placeholder-muted/70 focus:border-secondary focus:bg-surface focus:outline-none"
              />
              <Button
                variant="secondary"
                loading={ghLoading}
                disabled={!repoUrl.trim()}
                onClick={handleVerifyGithub}
              >
                Verify
              </Button>
            </div>
            {ghError && (
              <ErrorState
                title="Couldn't verify repository"
                message={ghError}
                onRetry={handleVerifyGithub}
                onUseDemo={() => {
                  // Never fake a verification: offer a real public example repo to try instead.
                  setRepoUrl(DEMO_REPO_URL);
                  setGhError(null);
                }}
              />
            )}
            {ghSummary && !ghError && <p className={caption}>{ghSummary}</p>}
            {ghResults.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {ghResults.map((item) => (
                  <Chip
                    key={item.skill}
                    selected
                    label={`${item.skill} ✓ L${item.level} — evidence: ${item.evidence}`}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card padding="none">
            <div className="px-5 pt-5 sm:px-6 sm:pt-6">
              <h2 className={sectionTitle}>Skill by skill</h2>
              <p className={`mt-1 ${caption}`}>Cyan = your level now · dark blue line = what the role needs</p>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {rows.map((g, i) => (
                <motion.li
                  key={g.skill}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.25, ease: "easeOut" }}
                  className="grid gap-3 px-5 py-4 sm:px-6 md:grid-cols-[180px_200px_1fr] md:items-center"
                >
                  <div>
                    <p className={cardTitle}>{g.skill}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant={STATUS[g.status].variant}>{STATUS[g.status].label}</Badge>
                      <Badge variant="muted">{g.priority} priority</Badge>
                    </div>
                  </div>
                  <LevelBar current={g.currentLevel} required={g.requiredLevel} />
                  <p className="text-[15px] leading-[1.5] text-muted">{g.why}</p>
                </motion.li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className={`flex items-center gap-2 ${cardTitle}`}><Flag size={18} strokeWidth={1.75} className="text-muted" />Do this next</p>
              <p className="mt-1 text-[15px] leading-[1.6] text-muted">{gap.nextStep}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {!usedQuiz && (
                <Button variant="secondary" onClick={() => router.push("/assess")} icon={<ClipboardCheck size={18} strokeWidth={1.75} />}>Verify with quiz</Button>
              )}
              <Button onClick={() => router.push("/roadmap")} icon={<ArrowRight size={18} strokeWidth={1.75} />}>Generate my roadmap</Button>
            </div>
          </Card>
        </div>
      )}
    </PageTransition>
  );
}
