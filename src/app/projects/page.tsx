"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  FolderGit2,
  PlayCircle,
  Plus,
  RefreshCw,
} from "lucide-react";
import { postJSON } from "@/lib/api";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { ProjectIdea } from "@/lib/types";
import {
  AILoadingState,
  Badge,
  Button,
  Card,
  Chip,
  ErrorState,
  useToast,
} from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const PROJECTS_LOADING_MESSAGES = [
  "Checking your high-priority skill gaps…",
  "Designing Beginner, Intermediate & Stretch projects…",
  "Tailoring tech stack to your current level…",
  "Drafting copyable resume bullets…",
];

type ProjectsResponse = ProjectIdea[] | { projects: ProjectIdea[] };

const levelVariant: Record<ProjectIdea["level"], "success" | "accent" | "warning"> = {
  Beginner: "success",
  Intermediate: "accent",
  Stretch: "warning",
};

export default function ProjectsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const hydrated = useHasHydrated();

  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const projects = useSkillSetu((s) => s.projects);

  const setProjects = useSkillSetu((s) => s.setProjects);
  const addProjectToRoadmap = useSkillSetu((s) => s.addProjectToRoadmap);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedTitle, setCopiedTitle] = useState<string | null>(null);
  const [addedTitles, setAddedTitles] = useState<Set<string>>(new Set());
  const fetchedRef = useRef(false);

  const fetchProjects = useCallback(async () => {
    if (!profile || !selectedRole) return;
    setLoading(true);
    setError(null);
    try {
      const res = await postJSON<ProjectsResponse>("/api/projects", {
        profile,
        selectedRole,
        gap,
      });
      const list = Array.isArray(res) ? res : res.projects;
      if (!list || list.length === 0) {
        throw new Error("No project ideas were returned. Please retry.");
      }
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate project ideas.");
    } finally {
      setLoading(false);
    }
  }, [profile, selectedRole, gap, setProjects]);

  useEffect(() => {
    if (!hydrated || !profile || !selectedRole) return;
    if (projects.length === 0 && !fetchedRef.current) {
      fetchedRef.current = true;
      void fetchProjects();
    }
  }, [hydrated, profile, selectedRole, projects.length, fetchProjects]);

  const handleCopyBullet = async (project: ProjectIdea) => {
    try {
      await navigator.clipboard.writeText(project.resumeBullet);
      setCopiedTitle(project.title);
      toast("Resume bullet copied to clipboard.", "success");
      setTimeout(() => setCopiedTitle((prev) => (prev === project.title ? null : prev)), 2000);
    } catch {
      toast("Could not copy automatically—please copy manually.", "warning");
    }
  };

  const handleAddToRoadmap = (project: ProjectIdea) => {
    if (!roadmap) {
      toast("Generate your roadmap first, then add this project.", "warning");
      router.push("/roadmap");
      return;
    }
    addProjectToRoadmap(project);
    setAddedTitles((prev) => new Set(prev).add(project.title));
    toast(`Added "${project.title}" to your roadmap.`, "success");
  };

  const handleUseDemo = () => {
    loadDemo();
    toast("Loaded demo student (Case A) projects.", "success");
  };

  if (!hydrated) {
    return (
      <AILoadingState
        title="Loading projects"
        messages={["Restoring your project recommendations…"]}
        cards={3}
      />
    );
  }

  // Empty state
  if (!profile || !selectedRole) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Portfolio projects
          </h1>
          <Card className="max-w-xl space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">
              {!profile ? "Create your profile first" : "Pick a target career first"}
            </h2>
            <p className="text-[15px] text-muted">
              {!profile
                ? "Tell us your skills and interests so we can recommend projects that close your gaps."
                : "Choose a target role first so projects align with your gap report."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={!profile ? "/onboarding" : "/careers"}>
                <Button
                  variant="primary"
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  {!profile ? "Go to onboarding" : "Choose a career"}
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

  if (loading) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <div className="space-y-1">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Portfolio projects
            </h1>
            <p className="text-[15px] text-muted">
              Designing practical builds for <span className="font-medium text-on-surface">{selectedRole}</span>
            </p>
          </div>
          <AILoadingState title="Generating project ideas" messages={PROJECTS_LOADING_MESSAGES} cards={3} />
        </div>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Portfolio projects
          </h1>
          <ErrorState
            title="Couldn't load project ideas"
            message={error}
            onRetry={fetchProjects}
            onUseDemo={handleUseDemo}
          />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="accent">{selectedRole}</Badge>
              {gap?.keyGap && (
                <span className="text-[13px] text-muted">
                  Targeting gap: <span className="font-medium text-on-surface">{gap.keyGap}</span>
                </span>
              )}
            </div>
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Portfolio projects
            </h1>
            <p className="text-[15px] text-muted">
              {profile.name}, build these to close your high-priority gaps and strengthen your resume.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={() => {
                fetchedRef.current = true;
                void fetchProjects();
              }}
              icon={<RefreshCw className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            >
              Regenerate ideas
            </Button>
            <Link href="/roadmap">
              <Button
                variant="primary"
                icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              >
                View roadmap
              </Button>
            </Link>
          </div>
        </div>

        {/* Project cards */}
        <div className="grid gap-6 lg:grid-cols-3">
          {projects.map((project) => {
            const isCopied = copiedTitle === project.title;
            const isAdded = addedTitles.has(project.title);

            return (
              <Card key={project.title} className="flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  {/* Top meta */}
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={levelVariant[project.level]}>{project.level}</Badge>
                    <span className="inline-flex items-center gap-1 font-mono-num text-[12px] text-muted">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {project.estHours}h
                    </span>
                  </div>

                  {/* Title & problem */}
                  <div className="space-y-1.5">
                    <h2 className="text-[18px] font-semibold leading-[1.3] text-on-surface">
                      {project.title}
                    </h2>
                    <p className="text-[14px] text-muted">{project.problem}</p>
                  </div>

                  {/* Why you */}
                  <div className="rounded-[10px] border border-border border-l-[3px] border-l-primary bg-subtle-bg p-3 text-[13px] text-on-surface">
                    <span className="font-semibold">Why this fits you: </span>
                    {project.whyYou}
                  </div>

                  {/* Stack */}
                  <div className="space-y-1.5">
                    <p className="text-[12px] font-medium uppercase tracking-wider text-muted">
                      Tech stack
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <Chip key={tech} label={tech} className="text-[12px] px-2.5 py-1" />
                      ))}
                    </div>
                  </div>

                  {/* Skills covered */}
                  <div className="space-y-1.5">
                    <p className="text-[12px] font-medium uppercase tracking-wider text-muted">
                      Skills covered
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.skillsCovered.map((sk) => (
                        <Badge key={sk} variant="muted">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Key features */}
                  <div className="space-y-1.5">
                    <p className="text-[12px] font-medium uppercase tracking-wider text-muted">
                      Key features
                    </p>
                    <ul className="space-y-1 text-[13px] text-on-surface list-disc list-inside">
                      {project.features.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Build steps */}
                  <div className="space-y-1.5">
                    <p className="text-[12px] font-medium uppercase tracking-wider text-muted">
                      Build steps
                    </p>
                    <ol className="space-y-1.5 text-[13px] text-muted">
                      {project.steps.map((st, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono-num text-[11px] font-medium text-secondary mt-0.5">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="text-on-surface">{st}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Resume bullet + Add to roadmap */}
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="rounded-[10px] border border-border bg-subtle-bg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Resume bullet
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyBullet(project)}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-secondary hover:underline cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-success" strokeWidth={2} />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-[13px] leading-[1.45] text-on-surface">
                      {project.resumeBullet}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={isAdded}
                    onClick={() => handleAddToRoadmap(project)}
                    icon={
                      isAdded ? (
                        <Check className="h-[18px] w-[18px] text-success" strokeWidth={1.75} />
                      ) : roadmap ? (
                        <Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      ) : (
                        <FolderGit2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      )
                    }
                  >
                    {isAdded
                      ? "Added to roadmap"
                      : roadmap
                        ? "Add to roadmap"
                        : "Generate roadmap to add"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}

