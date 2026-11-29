"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, FileText, Plus, Upload } from "lucide-react";
import { postJSON } from "@/lib/api";
import { useHasHydrated, useSkillSetu } from "@/lib/store";
import type { Experience, Level, ParsedResume, Profile, ProfileSkill } from "@/lib/types";
import { Button, Card, Chip, ErrorState, Skeleton, Slider, useToast } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";

const DEGREES = ["B.Tech", "B.E.", "BCA", "B.Sc", "MCA", "M.Tech", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year", "Graduate"];

const INTEREST_OPTIONS = [
  "AI",
  "Web",
  "Mobile",
  "Data",
  "Cloud",
  "Cybersecurity",
  "Design/UI",
  "Game Dev",
  "DevOps",
  "Problem Solving",
  "Research",
];

const SKILL_SUGGESTIONS = [
  "Python",
  "JavaScript",
  "HTML",
  "CSS",
  "Java",
  "C++",
  "SQL",
  "React",
  "Git",
  "Basic Maths",
  "Data Structures",
  "Linux",
];

const ROLE_OPTIONS = [
  "Not sure",
  "AI/ML Engineer",
  "Data Scientist",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Software Development Engineer (SDE)",
  "Cloud / DevOps Engineer",
  "Data Engineer",
  "Cybersecurity Analyst",
  "Mobile App Developer",
  "UI/UX Designer",
  "Game Developer",
];

const TIMELINE_OPTIONS = [4, 8, 12, 16, 24];

const EXPERIENCE_LEVELS: { value: Experience; desc: string }[] = [
  { value: "Beginner", desc: "Learning fundamentals" },
  { value: "Intermediate", desc: "Built a few projects" },
  { value: "Advanced", desc: "Internships or major projects" },
];

const LEVEL_LABELS: Record<Level, string> = {
  0: "0 - None",
  1: "1 - Beginner",
  2: "2 - Basic",
  3: "3 - Intermediate",
  4: "4 - Proficient",
  5: "5 - Strong",
};

const STEP_TITLES = [
  { title: "Academic basics", subtitle: "Tell us where you are in your studies." },
  { title: "Your interests", subtitle: "Pick areas you want to explore." },
  { title: "Current skills", subtitle: "Select your skills and rate your level (1–5)." },
  { title: "Goal & schedule", subtitle: "Set your target role and weekly hours." },
];

const inputClass =
  "w-full rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] px-3.5 py-2.5 text-[15px] text-[var(--ink)] placeholder-[var(--muted)]/70 focus:border-[var(--secondary)] focus:bg-[var(--surface)] focus:outline-none transition-colors";

export default function OnboardingPage() {
  const hydrated = useHasHydrated();
  const existingProfile = useSkillSetu((s) => s.profile);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[560px] py-4">
        <Card padding="lg" className="space-y-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    );
  }

  return <OnboardingForm initialProfile={existingProfile} />;
}

function OnboardingForm({ initialProfile }: { initialProfile: Profile | null }) {
  const router = useRouter();
  const { toast } = useToast();
  const setProfile = useSkillSetu((s) => s.setProfile);
  const loadDemo = useSkillSetu((s) => s.loadDemo);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState(0);
  const [resumeParsing, setResumeParsing] = useState(false);
  const [resumeFilled, setResumeFilled] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Step 1: Basics
  const [name, setName] = useState(() => initialProfile?.name ?? "");
  const [degree, setDegree] = useState(() => initialProfile?.degree ?? "B.Tech");
  const [branch, setBranch] = useState(() => initialProfile?.branch ?? "CSE");
  const [year, setYear] = useState(() => initialProfile?.year ?? "2nd Year");
  const [college, setCollege] = useState(() => initialProfile?.college ?? "");

  // Step 2: Interests
  const [interests, setInterests] = useState<string[]>(
    () => initialProfile?.interests ?? ["AI", "Problem Solving"],
  );
  const [customInterest, setCustomInterest] = useState("");

  // Step 3: Skills
  const [skills, setSkills] = useState<ProfileSkill[]>(
    () =>
      initialProfile?.skills ?? [
        { name: "Python", selfLevel: 3 },
        { name: "Basic Maths", selfLevel: 3 },
      ],
  );
  const [customSkill, setCustomSkill] = useState("");
  const [experience, setExperience] = useState<Experience>(
    () => initialProfile?.experience ?? "Beginner",
  );

  // Step 4: Goal & Schedule
  const [goal, setGoal] = useState(() => initialProfile?.goal ?? "Not sure");
  const [hoursPerWeek, setHoursPerWeek] = useState(() => initialProfile?.hoursPerWeek ?? 10);
  const [timelineWeeks, setTimelineWeeks] = useState(() => initialProfile?.timelineWeeks ?? 12);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const addCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!interests.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest("");
  };

  const toggleSkill = (skillName: string) => {
    setSkills((prev) => {
      const exists = prev.some((s) => s.name.toLowerCase() === skillName.toLowerCase());
      if (exists) {
        return prev.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase());
      }
      return [...prev, { name: skillName, selfLevel: 2 }];
    });
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSkills((prev) => [...prev, { name: trimmed, selfLevel: 2 }]);
    }
    setCustomSkill("");
  };

  const updateSkillLevel = (skillName: string, level: Level) => {
    setSkills((prev) =>
      prev.map((s) => (s.name === skillName ? { ...s, selfLevel: level } : s)),
    );
  };

  const validateStep = (): boolean => {
    if (step === 0) {
      if (!name.trim()) {
        toast("Please enter your name.", "warning");
        return false;
      }
      if (!branch.trim()) {
        toast("Please enter your branch or major.", "warning");
        return false;
      }
    }
    if (step === 1 && interests.length === 0) {
      toast("Pick at least one interest.", "warning");
      return false;
    }
    if (step === 2 && skills.length === 0) {
      toast("Select at least one skill.", "warning");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(3, s + 1));
  };

  const handleResumeFile = async (file: File) => {
    if (file.type && file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast("Please upload a PDF file.", "warning");
      return;
    }
    setResumeParsing(true);
    setResumeError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Could not read the selected file."));
        reader.readAsDataURL(file);
      });
      const fileBase64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      const parsed = await postJSON<ParsedResume>("/api/parse-resume", {
        fileBase64,
        mimeType: "application/pdf",
      });
      if (parsed.name) setName(parsed.name);
      if (parsed.degree && DEGREES.includes(parsed.degree)) setDegree(parsed.degree);
      if (parsed.branch) setBranch(parsed.branch);
      if (parsed.year && YEARS.includes(parsed.year)) setYear(parsed.year);
      if (parsed.college) setCollege(parsed.college);
      if (parsed.interests && parsed.interests.length > 0) setInterests(parsed.interests);
      if (parsed.skills && parsed.skills.length > 0) setSkills(parsed.skills);
      setResumeFilled(true);
      toast("Resume parsed! Review your prefilled details across steps.", "success");
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : "Could not parse resume.");
    } finally {
      setResumeParsing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;

    const profile: Profile = {
      name: name.trim(),
      degree,
      branch: branch.trim(),
      year,
      college: college.trim() || undefined,
      interests,
      skills,
      experience,
      goal,
      hoursPerWeek,
      timelineWeeks,
    };

    setProfile(profile);
    toast("Profile saved! Finding your best-fit careers…", "success");
    router.push("/careers");
  };

  const allInterestChips = Array.from(new Set([...INTEREST_OPTIONS, ...interests]));
  const allSkillChips = Array.from(
    new Set([...SKILL_SUGGESTIONS, ...skills.map((s) => s.name)]),
  );

  const progressPct = ((step + 1) / STEP_TITLES.length) * 100;

  return (
    <PageTransition>
      <div className="mx-auto max-w-[560px] py-4">
        <Card padding="none" className="overflow-hidden">
          {/* Thin cyan progress bar on top */}
          <div className="h-1 w-full bg-[var(--border)]">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-200 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Step header */}
            <div className="space-y-1.5">
              <span className="font-mono-num text-[12px] font-medium uppercase tracking-wider text-[var(--muted)]">
                STEP 0{step + 1} / 0{STEP_TITLES.length}
              </span>
              <h1 className="text-[28px] sm:text-[36px] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--ink)]">
                {STEP_TITLES[step].title}
              </h1>
              <p className="text-[15px] text-[var(--muted)]">{STEP_TITLES[step].subtitle}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="step-0"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-4"
                  >
                    {/* Fast start PDF resume drop zone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const f = e.dataTransfer.files?.[0];
                        if (f) void handleResumeFile(f);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`rounded-[10px] border border-dashed p-4 transition-colors cursor-pointer ${
                        isDragging
                          ? "border-primary bg-primary-soft"
                          : "border-border bg-subtle-bg hover:border-secondary"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleResumeFile(f);
                          e.target.value = "";
                        }}
                      />
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-surface border border-border text-ink">
                            {resumeParsing ? (
                              <FileText className="h-[18px] w-[18px] animate-pulse" strokeWidth={1.75} />
                            ) : (
                              <Upload className="h-[18px] w-[18px]" strokeWidth={1.75} />
                            )}
                          </div>
                          <div>
                            <p className="text-[14px] font-medium text-ink">
                              {resumeParsing
                                ? "Reading your resume…"
                                : "Fast start: upload your resume (PDF)"}
                            </p>
                            <p className="text-[12px] text-muted">
                              Drag & drop or click to prefill all steps automatically
                            </p>
                          </div>
                        </div>
                        {resumeFilled && (
                          <span className="font-hand text-[22px] leading-none text-secondary shrink-0">
                            filled from your resume ✓
                          </span>
                        )}
                      </div>
                    </div>

                    {resumeError && (
                      <ErrorState
                        title="Couldn't read that resume"
                        message={resumeError}
                        onRetry={() => {
                          setResumeError(null);
                          fileInputRef.current?.click();
                        }}
                        onUseDemo={() => {
                          loadDemo();
                          toast("Loaded demo student (Case A).", "success");
                          router.push("/dashboard");
                        }}
                      />
                    )}

                    <div>
                      <label htmlFor="name" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                        Full name *
                      </label>
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="degree" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                          Degree
                        </label>
                        <select
                          id="degree"
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          className={inputClass}
                        >
                          {DEGREES.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="year" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                          Current year
                        </label>
                        <select
                          id="year"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className={inputClass}
                        >
                          {YEARS.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="branch" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                          Branch / Major *
                        </label>
                        <input
                          id="branch"
                          type="text"
                          value={branch}
                          onChange={(e) => setBranch(e.target.value)}
                          placeholder="e.g. CSE, IT, ECE"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="college" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                          College (optional)
                        </label>
                        <input
                          id="college"
                          type="text"
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="e.g. NIT Trichy"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap gap-2">
                      {allInterestChips.map((item) => (
                        <Chip
                          key={item}
                          label={item}
                          selected={interests.includes(item)}
                          onClick={() => toggleInterest(item)}
                        />
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customInterest}
                        onChange={(e) => setCustomInterest(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomInterest();
                          }
                        }}
                        placeholder="Add another interest (e.g. Robotics)"
                        className={inputClass}
                      />
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={addCustomInterest}
                        icon={<Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                      >
                        Add
                      </Button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {allSkillChips.map((s) => {
                          const selected = skills.some(
                            (item) => item.name.toLowerCase() === s.toLowerCase(),
                          );
                          return (
                            <Chip
                              key={s}
                              label={s}
                              selected={selected}
                              onClick={() => toggleSkill(s)}
                            />
                          );
                        })}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customSkill}
                          onChange={(e) => setCustomSkill(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addCustomSkill();
                            }
                          }}
                          placeholder="Add custom skill (e.g. TypeScript, Docker)"
                          className={inputClass}
                        />
                        <Button
                          variant="secondary"
                          size="md"
                          onClick={addCustomSkill}
                          icon={<Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                        >
                          Add
                        </Button>
                      </div>
                    </div>

                    {skills.length > 0 && (
                      <div className="space-y-4 rounded-[10px] border border-[var(--border)] bg-[var(--subtle-bg)] p-4">
                        <p className="text-[13px] font-medium text-[var(--muted)]">
                          Rate your current level (1–5)
                        </p>
                        {skills.map((s) => (
                          <Slider
                            key={s.name}
                            label={s.name}
                            min={1}
                            max={5}
                            step={1}
                            value={s.selfLevel}
                            valueLabel={LEVEL_LABELS[s.selfLevel]}
                            onChange={(val) => updateSkillLevel(s.name, val as Level)}
                          />
                        ))}
                      </div>
                    )}

                    <div className="space-y-2">
                      <p className="text-[14px] font-medium text-[var(--ink)]">Overall experience</p>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {EXPERIENCE_LEVELS.map((lvl) => {
                          const active = experience === lvl.value;
                          return (
                            <button
                              key={lvl.value}
                              type="button"
                              onClick={() => setExperience(lvl.value)}
                              className={`rounded-[10px] border p-3 text-left transition-colors cursor-pointer ${
                                active
                                  ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                                  : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--subtle-bg)]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[14px] font-semibold text-[var(--ink)]">
                                  {lvl.value}
                                </span>
                                {active && <Check className="h-4 w-4 text-[var(--ink)]" strokeWidth={2} />}
                              </div>
                              <p className="mt-1 text-[12px] text-[var(--muted)]">{lvl.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-5"
                  >
                    <div>
                      <label htmlFor="goal" className="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
                        Target career role
                      </label>
                      <select
                        id="goal"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        className={inputClass}
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r === "Not sure" ? "Not sure — recommend best roles for me" : r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Slider
                      label="Weekly study time"
                      min={2}
                      max={30}
                      step={1}
                      value={hoursPerWeek}
                      valueLabel={`${hoursPerWeek} hrs/wk`}
                      minLabel="2 hrs"
                      maxLabel="30 hrs"
                      onChange={setHoursPerWeek}
                    />

                    <div className="space-y-2">
                      <p className="text-[14px] font-medium text-[var(--ink)]">Target timeline</p>
                      <div className="flex flex-wrap gap-2">
                        {TIMELINE_OPTIONS.map((wk) => (
                          <Chip
                            key={wk}
                            label={`${wk} weeks`}
                            selected={timelineWeeks === wk}
                            onClick={() => setTimelineWeeks(wk)}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer actions */}
              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  icon={<ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                >
                  Back
                </Button>

                {step < 3 ? (
                  <Button
                    variant="primary"
                    onClick={handleNext}
                    icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                  >
                    Continue
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    icon={<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                  >
                    Explore my careers
                  </Button>
                )}
              </div>
            </form>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
