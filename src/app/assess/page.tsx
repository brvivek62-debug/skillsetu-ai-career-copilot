"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  RefreshCw,
  SkipForward,
  XCircle,
} from "lucide-react";
import { postJSON } from "@/lib/api";
import { effectiveSkills } from "@/lib/progress";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { QuizQuestion } from "@/lib/types";
import {
  AILoadingState,
  Badge,
  Button,
  Card,
  ErrorState,
  ProgressRing,
  useToast,
} from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const QUIZ_LOADING_MESSAGES = [
  "Reading your profile…",
  "Picking the 4 most important skills for your role…",
  "Calibrating question difficulty to your self-ratings…",
  "Preparing instant explanations…",
];

type QuizResponse = QuizQuestion[] | { questions: QuizQuestion[] };

export default function AssessPage() {
  const router = useRouter();
  const { toast } = useToast();
  const hydrated = useHasHydrated();

  const profile = useSkillSetu((s) => s.profile);
  const selectedRole = useSkillSetu((s) => s.selectedRole);
  const quiz = useSkillSetu((s) => s.quiz);
  const quizAnswers = useSkillSetu((s) => s.quizAnswers);
  const verifiedSkills = useSkillSetu((s) => s.verifiedSkills);

  const setQuiz = useSkillSetu((s) => s.setQuiz);
  const answerQuiz = useSkillSetu((s) => s.answerQuiz);
  const gradeQuiz = useSkillSetu((s) => s.gradeQuiz);
  const skipQuiz = useSkillSetu((s) => s.skipQuiz);
  const loadDemo = useSkillSetu((s) => s.loadDemo);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchedRef = useRef(false);

  const hasResults = Object.keys(verifiedSkills).length > 0;

  const fetchQuiz = useCallback(async () => {
    if (!profile || !selectedRole) return;
    setLoading(true);
    setError(null);
    try {
      const res = await postJSON<QuizResponse>("/api/quiz", {
        profile,
        selectedRole,
      });
      const questions = Array.isArray(res) ? res : res.questions;
      if (!questions || questions.length === 0) {
        throw new Error("No quiz questions were returned. Please retry.");
      }
      setQuiz(questions);
      setCurrentIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate quiz.");
    } finally {
      setLoading(false);
    }
  }, [profile, selectedRole, setQuiz]);

  useEffect(() => {
    if (!hydrated || !profile || !selectedRole) return;
    if (quiz.length === 0 && !hasResults && !fetchedRef.current) {
      fetchedRef.current = true;
      void fetchQuiz();
    }
  }, [hydrated, profile, selectedRole, quiz.length, hasResults, fetchQuiz]);

  const handleSkip = () => {
    skipQuiz();
    toast("Using your self-ratings for gap analysis.", "info");
    router.push("/gaps");
  };

  const handleUseDemo = () => {
    loadDemo();
    toast("Loaded demo student (Case A).", "success");
    router.push("/gaps");
  };

  const handleFinish = () => {
    gradeQuiz();
    toast("Quiz graded! Here are your verified skill levels.", "success");
  };

  const handleRetake = () => {
    fetchedRef.current = true;
    void fetchQuiz();
  };

  if (!hydrated) {
    return <AILoadingState title="Loading assessment" messages={["Restoring your session…"]} cards={1} />;
  }

  // Empty state: missing profile or role
  if (!profile || !selectedRole) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
            Skill assessment
          </h1>
          <Card className="max-w-xl space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">
              {!profile ? "Create your profile first" : "Pick a target career first"}
            </h2>
            <p className="text-[15px] text-muted">
              {!profile
                ? "We need your academic background and self-rated skills to tailor a 12-question assessment."
                : "Choose a role on the Careers page so we know which 4 core skills to test."}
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

  // Loading state
  if (loading) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <div className="space-y-1">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Skill assessment
            </h1>
            <p className="text-[15px] text-muted">
              Tailoring 12 questions for <span className="font-medium text-on-surface">{selectedRole}</span>
            </p>
          </div>
          <AILoadingState title="Generating quiz" messages={QUIZ_LOADING_MESSAGES} cards={2} />
        </div>
      </PageTransition>
    );
  }

  // Error state
  if (error) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Skill assessment
            </h1>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSkip}
              icon={<SkipForward className="h-[16px] w-[16px]" strokeWidth={1.75} />}
            >
              Skip quiz — use self-ratings
            </Button>
          </div>
          <ErrorState
            title="Couldn't generate the quiz"
            message={error}
            onRetry={fetchQuiz}
            onUseDemo={handleUseDemo}
          />
        </div>
      </PageTransition>
    );
  }

  // Results view
  if (hasResults) {
    const merged = effectiveSkills(profile.skills, verifiedSkills);
    const verifiedOnly = merged.filter((s) => s.verifiedLevel !== undefined);
    const chartData = verifiedOnly.map((s) => ({
      skill: s.name,
      Claimed: s.selfLevel,
      Verified: s.verifiedLevel ?? 0,
    }));

    const totalCorrect = quiz.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.answerIndex ? 1 : 0),
      0,
    );
    const scorePct = quiz.length ? Math.round((totalCorrect / quiz.length) * 100) : 0;

    return (
      <PageTransition>
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="accent">{selectedRole}</Badge>
                {quiz.length > 0 && (
                  <span className="font-mono-num text-[13px] text-muted">
                    {totalCorrect}/{quiz.length} correct
                  </span>
                )}
              </div>
              <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
                Claimed vs verified skills
              </h1>
              <p className="text-[15px] text-muted">
                {profile.name}, your verified levels will be used to compute an accurate gap report.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="secondary"
                onClick={handleRetake}
                icon={<RefreshCw className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              >
                Retake quiz
              </Button>
              <Link href="/gaps">
                <Button
                  variant="primary"
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Continue to gap analysis
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Bar chart */}
            <Card className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Self-rating vs quiz verification (0–5)
                </h2>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid stroke="#E6E7E9" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="skill"
                      tick={{ fill: "#5B5F66", fontSize: 12 }}
                      axisLine={{ stroke: "#E6E7E9" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      ticks={[0, 1, 2, 3, 4, 5]}
                      tick={{ fill: "#5B5F66", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E6E7E9",
                        borderRadius: "10px",
                        fontSize: "13px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "13px" }} />
                    <Bar dataKey="Claimed" fill="#0443B5" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Verified" fill="#36C5F0" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Score summary */}
            <Card className="lg:col-span-4 flex flex-col justify-between gap-6">
              <div className="flex items-center gap-4">
                <ProgressRing value={scorePct} size={88} strokeWidth={8} color="#36C5F0" />
                <div>
                  <p className="text-[16px] font-semibold text-on-surface">Quiz score</p>
                  <p className="text-[13px] text-muted">
                    {quiz.length
                      ? `You answered ${totalCorrect} of ${quiz.length} correctly.`
                      : "Verified skill levels saved."}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border pt-4">
                {verifiedOnly.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-[14px]">
                    <span className="font-medium text-on-surface">{s.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] text-muted">
                        claimed {s.selfLevel}/5
                      </span>
                      <Badge variant="accent">
                        <span className="font-mono-num">{s.verifiedLevel}/5</span>
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </PageTransition>
    );
  }

  // Active quiz view
  const question = quiz[currentIndex];
  if (!question) {
    return (
      <PageTransition>
        <Card className="max-w-xl space-y-4">
          <h2 className="text-[18px] font-semibold text-on-surface">Ready for your skill quiz</h2>
          <p className="text-[15px] text-muted">
            Take a quick 12-question assessment for {selectedRole}, or skip to use your self-ratings.
          </p>
          <div className="flex gap-3">
            <Button variant="primary" onClick={fetchQuiz}>
              Start assessment
            </Button>
            <Button variant="secondary" onClick={handleSkip}>
              Skip quiz — use self-ratings
            </Button>
          </div>
        </Card>
      </PageTransition>
    );
  }

  const chosenIndex = quizAnswers[question.id];
  const hasAnswered = chosenIndex !== undefined;
  const isCorrect = chosenIndex === question.answerIndex;
  const progressPct = ((currentIndex + 1) / quiz.length) * 100;
  const isLast = currentIndex === quiz.length - 1;
  const answeredCount = Object.keys(quizAnswers).length;

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-on-surface">
              Skill assessment
            </h1>
            <p className="text-[14px] text-muted">
              Testing 4 core skills for <span className="font-medium text-on-surface">{selectedRole}</span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            icon={<SkipForward className="h-[16px] w-[16px]" strokeWidth={1.75} />}
          >
            Skip quiz — use self-ratings
          </Button>
        </div>

        <Card padding="none" className="overflow-hidden">
          {/* Top cyan progress bar */}
          <div className="h-1 w-full bg-border">
            <div
              className="h-full bg-primary transition-all duration-200 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Question meta */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-num text-[12px] font-medium uppercase tracking-wider text-muted">
                QUESTION {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(quiz.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant="accent">{question.skill}</Badge>
                <Badge
                  variant={
                    question.difficulty === "easy"
                      ? "success"
                      : question.difficulty === "medium"
                        ? "warning"
                        : "danger"
                  }
                >
                  {question.difficulty}
                </Badge>
              </div>
            </div>

            {/* Question prompt */}
            <h2 className="text-[18px] font-semibold leading-[1.4] text-on-surface">
              {question.question}
            </h2>

            {/* Options */}
            <div className="space-y-2.5">
              {question.options.map((option, idx) => {
                const isSelected = chosenIndex === idx;
                const isRightOption = idx === question.answerIndex;

                let optionStyle =
                  "border-border bg-surface text-on-surface hover:bg-subtle-bg";
                if (hasAnswered) {
                  if (isRightOption) {
                    optionStyle = "border-[#C5EBD3] bg-success-bg text-on-surface";
                  } else if (isSelected && !isRightOption) {
                    optionStyle = "border-[#F7CACA] bg-danger-bg text-on-surface";
                  } else {
                    optionStyle = "border-border bg-subtle-bg text-muted opacity-75";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => answerQuiz(question.id, idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-4 py-3.5 text-left text-[15px] transition-colors ${
                      hasAnswered ? "cursor-default" : "cursor-pointer"
                    } ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-[12px] font-medium text-muted">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{option}</span>
                    </div>
                    {hasAnswered && isRightOption && (
                      <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-success" strokeWidth={1.75} />
                    )}
                    {hasAnswered && isSelected && !isRightOption && (
                      <XCircle className="h-[18px] w-[18px] shrink-0 text-danger" strokeWidth={1.75} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant feedback */}
            {hasAnswered && (
              <div
                className={`rounded-[10px] border p-4 text-[14px] ${
                  isCorrect
                    ? "border-[#C5EBD3] bg-success-bg text-on-surface"
                    : "border-[#F7CACA] bg-danger-bg text-on-surface"
                }`}
              >
                <p className="font-semibold mb-1">
                  {isCorrect ? "Correct!" : "Not quite."}
                </p>
                <p className="text-on-surface/90">{question.explanation}</p>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button
                variant="ghost"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </Button>

              {!isLast ? (
                <Button
                  variant="primary"
                  disabled={!hasAnswered}
                  onClick={() => setCurrentIndex((i) => Math.min(quiz.length - 1, i + 1))}
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Next question
                </Button>
              ) : (
                <Button
                  variant="primary"
                  disabled={!hasAnswered && answeredCount < quiz.length}
                  onClick={handleFinish}
                  icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  See verified results
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}

