"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { postJSON } from "@/lib/api";
import { withArticle } from "@/lib/text";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type {
  InterviewEvaluation,
  InterviewQuestion,
  InterviewType,
} from "@/lib/types";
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

const INTERVIEW_TYPES: InterviewType[] = ["Technical", "HR", "Project discussion"];

const LOADING_QUESTIONS_MSG = [
  "Reading your profile and target role…",
  "Drafting 5 role-specific interview questions…",
  "Adding hints for strong answers…",
];

const PREP_CHECKLIST = [
  { id: "resume", label: "Tailor 1-page resume with quantified project bullets" },
  { id: "github", label: "Pin top 2–3 repositories on GitHub with clear READMEs" },
  { id: "dsa", label: "Review core data structures, complexity, and SQL basics" },
  { id: "mock", label: "Practise 2–3 timed mock answers out loud before the interview" },
];

type QuestionsResponse = InterviewQuestion[] | { questions: InterviewQuestion[] };

function demoQuestionsFor(role: string, type: InterviewType): InterviewQuestion[] {
  return [
    {
      id: "demo-q1",
      type,
      question: `Walk me through a technical problem you solved recently that prepares you for ${withArticle(role)} internship.`,
      hint: "Use STAR: context, your exact implementation choice, trade-off, and measurable outcome.",
    },
    {
      id: "demo-q2",
      type,
      question: `Which core skill for ${role} are you strongest in right now, and how did you verify it?`,
      hint: "Reference a concrete project, metric, or debugging story—not just coursework.",
    },
    {
      id: "demo-q3",
      type,
      question: `If you had to learn an unfamiliar tool on the job in your first week as ${withArticle(role)}, how would you approach it?`,
      hint: "Show structured learning: docs, minimal prototype, tests, and asking targeted questions.",
    },
    {
      id: "demo-q4",
      type,
      question: `Describe a bug or bottleneck you hit in a project and how you diagnosed and fixed it.`,
      hint: "Explain how you reproduced it, isolated the root cause, and prevented regressions.",
    },
    {
      id: "demo-q5",
      type,
      question: `Why does ${role} interest you over other software or data tracks right now?`,
      hint: "Connect your academic background, projects, and the kind of problems you enjoy solving.",
    },
  ];
}

export default function InterviewPage() {
  const { toast } = useToast();
  const hydrated = useHasHydrated();

  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const projects = useSkillSetu((s) => s.projects);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);
  const interviewLog = useSkillSetu((s) => s.interviewLog);
  const addInterviewEntry = useSkillSetu((s) => s.addInterviewEntry);
  const setInterviewEvaluation = useSkillSetu((s) => s.setInterviewEvaluation);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const [interviewType, setInterviewType] = useState<InterviewType>("Technical");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [answer, setAnswer] = useState("");

  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestEval, setLatestEval] = useState<InterviewEvaluation | null>(null);
  const [checkedPrep, setCheckedPrep] = useState<Set<string>>(new Set());

  const handleGenerateQuestions = async () => {
    if (!profile || !selectedRole) return;
    setLoadingQuestions(true);
    setError(null);
    setLatestEval(null);
    setAnswer("");
    setShowHint(false);
    try {
      const res = await postJSON<QuestionsResponse>("/api/interview", {
        mode: "questions",
        type: interviewType,
        profile,
        selectedRole,
        projects,
        verifiedSkills,
      });
      const list = Array.isArray(res) ? res : res.questions;
      if (!list || list.length === 0) {
        throw new Error("No interview questions were returned. Please retry.");
      }
      setQuestions(list);
      setActiveIndex(0);
    } catch (err) {
      // Fallback: keep the student practising with sample questions when the AI is unavailable.
      const reason = err instanceof Error ? err.message : "The AI is unavailable.";
      setQuestions(demoQuestionsFor(selectedRole, interviewType));
      setActiveIndex(0);
      toast(`${reason} Showing sample questions instead — tap "New question set" to retry.`, "warning");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleEvaluate = async () => {
    const q = questions[activeIndex];
    if (!q || !profile || !selectedRole) return;
    if (answer.trim().length < 15) {
      toast("Write a fuller answer (at least 15 characters) for meaningful feedback.", "warning");
      return;
    }
    setEvaluating(true);
    setError(null);
    const entryId = addInterviewEntry({
      type: interviewType,
      question: q.question,
      answer: answer.trim(),
    });
    try {
      const evalRes = await postJSON<InterviewEvaluation>("/api/interview", {
        mode: "evaluate",
        type: interviewType,
        question: q.question,
        answer: answer.trim(),
        profile,
        selectedRole,
      });
      setInterviewEvaluation(entryId, evalRes);
      setLatestEval(evalRes);
      toast(`Answer scored ${evalRes.score}/10.`, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't evaluate your answer.");
    } finally {
      setEvaluating(false);
    }
  };

  const handleUseDemo = () => {
    if (!profile) loadDemo();
    const role = selectedRole ?? "AI/ML Engineer";
    setQuestions(demoQuestionsFor(role, interviewType));
    setActiveIndex(0);
    setError(null);
    setLatestEval(null);
    toast("Loaded sample interview questions.", "success");
  };

  const togglePrep = (id: string) => {
    setCheckedPrep((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (!hydrated) {
    return (
      <AILoadingState title="Loading interview prep" messages={["Restoring your session…"]} cards={2} />
    );
  }

  if (!profile || !selectedRole) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Interview prep
          </h1>
          <Card className="max-w-xl space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">
              {!profile ? "Create your profile first" : "Pick a target career first"}
            </h2>
            <p className="text-[15px] text-muted">
              {!profile
                ? "We tailor mock questions to your skills, projects, and target role."
                : "Select a career role first so your mock questions match what interviewers ask."}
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

  const activeQuestion = questions[activeIndex];

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="accent">{selectedRole}</Badge>
              <span className="font-mono text-[12px] text-muted">
                {interviewLog.length} practised
              </span>
            </div>
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Interview prep
            </h1>
            <p className="text-[15px] text-muted">
              {profile.name}, pick a round type to generate 5 role-specific questions and get instant feedback.
            </p>
          </div>
        </div>

        {/* Round selector */}
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[13px] font-medium text-muted">Interview round</p>
            <div className="flex flex-wrap gap-2">
              {INTERVIEW_TYPES.map((t) => (
                <Chip
                  key={t}
                  label={t}
                  selected={interviewType === t}
                  onClick={() => setInterviewType(t)}
                />
              ))}
            </div>
          </div>
          <Button
            variant={questions.length === 0 ? "primary" : "secondary"}
            loading={loadingQuestions}
            onClick={handleGenerateQuestions}
            icon={
              questions.length === 0 ? (
                <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.75} />
              ) : (
                <RefreshCw className="h-[18px] w-[18px]" strokeWidth={1.75} />
              )
            }
          >
            {questions.length === 0 ? "Generate 5 questions" : "New question set"}
          </Button>
        </Card>

        {loadingQuestions && (
          <AILoadingState title="Preparing mock interview" messages={LOADING_QUESTIONS_MSG} cards={2} />
        )}

        {error && !loadingQuestions && (
          <ErrorState
            title="Interview service unavailable"
            message={error}
            onRetry={questions.length === 0 ? handleGenerateQuestions : handleEvaluate}
            onUseDemo={handleUseDemo}
          />
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Question + Answer + Evaluation */}
          <div className="lg:col-span-8 space-y-6">
            {activeQuestion && !loadingQuestions && (
              <Card className="space-y-5">
                {/* Question tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                  <div className="flex flex-wrap gap-1.5">
                    {questions.map((q, idx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setAnswer("");
                          setLatestEval(null);
                          setShowHint(false);
                        }}
                        className={`rounded-[10px] px-3 py-1.5 font-mono text-[12px] font-medium transition-colors cursor-pointer ${
                          idx === activeIndex
                            ? "bg-primary-soft text-on-surface border border-primary"
                            : "bg-subtle-bg text-muted border border-border hover:text-on-surface"
                        }`}
                      >
                        Q{String(idx + 1).padStart(2, "0")}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-secondary hover:underline cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
                    {showHint ? "Hide hint" : "Show hint"}
                  </button>
                </div>

                <div className="space-y-2">
                  <Badge variant="muted">{activeQuestion.type}</Badge>
                  <h2 className="text-[18px] font-semibold leading-[1.4] text-on-surface">
                    {activeQuestion.question}
                  </h2>
                </div>

                {showHint && (
                  <div className="rounded-[10px] border border-border bg-subtle-bg p-3.5 text-[13px] text-on-surface">
                    <span className="font-semibold">What interviewers look for: </span>
                    {activeQuestion.hint}
                  </div>
                )}

                <div className="space-y-2">
                  <label htmlFor="interview-answer" className="block text-[14px] font-medium text-on-surface">
                    Your answer
                  </label>
                  <textarea
                    id="interview-answer"
                    rows={5}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer as you would explain it to an interviewer…"
                    className="w-full rounded-[10px] border border-border bg-subtle-bg p-3.5 text-[15px] text-on-surface placeholder-muted/70 focus:border-secondary focus:bg-surface focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    loading={evaluating}
                    onClick={handleEvaluate}
                    icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                  >
                    Evaluate answer
                  </Button>
                </div>
              </Card>
            )}

            {/* Evaluation result */}
            {latestEval && (
              <Card className="space-y-5">
                <div className="flex items-center gap-4 border-b border-border pb-4">
                  <ProgressRing
                    value={latestEval.score * 10}
                    size={84}
                    strokeWidth={8}
                    color="#36C5F0"
                    label={`${latestEval.score}/10`}
                  />
                  <div>
                    <h3 className="text-[18px] font-semibold text-on-surface">Answer feedback</h3>
                    <p className="text-[14px] text-muted">
                      Review what landed well and how to sharpen your response.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[10px] border border-[#C5EBD3] bg-success-bg p-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-success">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                      What was good
                    </p>
                    <ul className="space-y-1 text-[13px] text-on-surface list-disc list-inside">
                      {latestEval.good.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[10px] border border-[#FBE2B4] bg-warning-bg p-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-warning">
                      <AlertCircle className="h-4 w-4" strokeWidth={1.75} />
                      What to improve
                    </p>
                    <ul className="space-y-1 text-[13px] text-on-surface list-disc list-inside">
                      {latestEval.improve.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-[10px] border border-border bg-subtle-bg p-4 space-y-1.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                    Model answer
                  </p>
                  <p className="text-[14px] leading-[1.6] text-on-surface">
                    {latestEval.modelAnswer}
                  </p>
                </div>
              </Card>
            )}
          </div>

          {/* Right: Static prep checklist + recent log */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-on-surface">
                  {selectedRole} prep checklist
                </h2>
                <span className="font-mono text-[12px] text-muted">
                  {checkedPrep.size}/{PREP_CHECKLIST.length}
                </span>
              </div>
              <div className="space-y-2">
                {PREP_CHECKLIST.map((item) => {
                  const done = checkedPrep.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePrep(item.id)}
                      className="flex w-full items-start gap-3 rounded-[10px] border border-border bg-subtle-bg p-3 text-left transition-colors hover:bg-surface cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${
                          done
                            ? "bg-success-bg border-[#C5EBD3] text-success"
                            : "bg-surface border-border"
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" strokeWidth={2} />}
                      </span>
                      <span
                        className={`text-[13px] ${
                          done ? "line-through text-muted" : "text-on-surface"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            {interviewLog.length > 0 && (
              <Card className="space-y-3">
                <h3 className="text-[16px] font-semibold text-on-surface">Recent practice</h3>
                <div className="space-y-2">
                  {interviewLog.slice(-3).reverse().map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-[10px] border border-border bg-subtle-bg p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="muted">{entry.type}</Badge>
                        {entry.evaluation && (
                          <span className="font-mono text-[12px] font-medium text-secondary">
                            {entry.evaluation.score}/10
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-on-surface line-clamp-2">{entry.question}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

