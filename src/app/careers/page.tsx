"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Footprints, Hammer, RefreshCw } from "lucide-react";
import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ErrorState } from "@/components/ui/ErrorState";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { AILoadingState } from "@/components/ui/Skeleton";
import { postJSON } from "@/lib/api";
import { ROLES } from "@/lib/roles";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { CareerRec } from "@/lib/types";
import { useAICall } from "@/lib/use-ai-call";
import { caption, cardTitle, HandNote, NeedStep, PageHeader, sectionTitle } from "../_brain/NeedStep";
import { CHART } from "../_brain/SkillRadar";

export default function CareersPage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const profile = useSkillSetu((s) => s.profile);
  const careers = useSkillSetu((s) => s.careers);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const setCareers = useSkillSetu((s) => s.setCareers);
  const selectRole = useSkillSetu((s) => s.selectRole);

  const { loading, error, run } = useAICall(async () => {
    if (!profile) return;
    setCareers(await postJSON<CareerRec[]>("/api/careers", { profile }));
  }, hydrated && !!profile && careers.length === 0);

  const choose = (role: string) => {
    selectRole(role);
    router.push("/gaps");
  };

  if (!hydrated) return <AILoadingState title="Loading" messages={["Loading your profile…"]} />;
  if (!profile)
    return (
      <NeedStep
        title="First, tell us about you"
        message="We match careers to your education, skills, interests and goals."
        href="/onboarding"
        cta="Build my profile"
      />
    );

  const first = profile.name.split(" ")[0] || "there";
  const isGoal = (role: string) => profile.goal !== "Not sure" && role.toLowerCase() === profile.goal.toLowerCase();

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Step 02 / 05 · Careers"
        title={`${first}, these paths fit you best`}
        subtitle={
          <>
            Based on your {profile.year} {profile.degree}
            {profile.branch ? ` in ${profile.branch}` : ""}, your interest in {profile.interests.slice(0, 3).join(", ") || "tech"} and{" "}
            {profile.hoursPerWeek} hours a week.
          </>
        }
        actions={
          careers.length > 0 && (
            <Button variant="ghost" size="sm" onClick={run} loading={loading} icon={<RefreshCw size={18} strokeWidth={1.75} />}>
              Regenerate
            </Button>
          )
        }
      />

      {loading ? (
        <AILoadingState messages={["Reading your profile…", "Matching you to roles…", "Scoring how well each one fits…"]} />
      ) : error ? (
        <ErrorState title="We couldn't load your career matches" message={error} onRetry={run} />
      ) : (
        <div className="grid gap-4 pt-6 lg:grid-cols-3">
          {careers.map((c, i) => {
            const chosen = selectedRole === c.role;
            return (
              <motion.div
                key={c.role}
                className="relative"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25, ease: "easeOut" }}
              >
                {i === 0 && <HandNote className="absolute -top-7 left-2">best match ↓</HandNote>}
                <Card className={`flex h-full flex-col ${chosen ? "border-secondary" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap gap-1.5">
                        {isGoal(c.role) && <Badge variant="warning">Your goal</Badge>}
                        {chosen && <Badge variant="success">Selected</Badge>}
                      </div>
                      <h2 className={`mt-1 ${sectionTitle}`}>{c.role}</h2>
                    </div>
                    <ProgressRing value={c.fitScore} size={68} strokeWidth={6} sublabel="fit" color={CHART.current} />
                  </div>

                  <div className="mt-4">
                    <p className={cardTitle}>Why this fits you</p>
                    <p className="mt-1 text-[15px] leading-[1.6]">{c.whyYou}</p>
                  </div>
                  <p className={`mt-3 ${caption}`}>{c.whatTheyDo}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.coreSkills.map((s) => <Chip key={s} label={s} />)}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-border pt-4 text-[15px] leading-[1.5]">
                    <p className="flex gap-2">
                      <Footprints size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-muted" />
                      <span><span className="font-medium">First step: </span>{c.firstStep}</span>
                    </p>
                    <p className="flex gap-2">
                      <Hammer size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-muted" />
                      <span><span className="font-medium">Starter project: </span>{c.starterProject}</span>
                    </p>
                  </div>

                  <div className="mt-auto pt-6">
                    <Button
                      className="w-full"
                      variant={i === 0 ? "primary" : "secondary"}
                      onClick={() => choose(c.role)}
                      icon={<ArrowRight size={18} strokeWidth={1.75} />}
                    >
                      {chosen ? "Continue with this path" : "Choose this path"}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <section className="mt-12">
        <h2 className={sectionTitle}>Explore other roles</h2>
        <p className={`mt-1 ${caption}`}>Curious about something else? Pick any role to see your skill gaps for it.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <button key={r.title} type="button" onClick={() => choose(r.title)} className="text-left cursor-pointer">
              <Card variant="interactive" padding="sm" className={`h-full ${selectedRole === r.title ? "border-secondary" : ""}`}>
                <p className={cardTitle}>{r.title}</p>
                <p className={`mt-1 ${caption}`}>{r.oneLiner}</p>
                <p className="mt-2 text-[13px] text-secondary">{r.coreSkills.slice(0, 4).join(" · ")}</p>
              </Card>
            </button>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
