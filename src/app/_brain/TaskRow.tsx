"use client";

import { motion } from "framer-motion";
import { BookOpen, Check, CirclePlay, Dumbbell, Hammer, Search } from "lucide-react";
import { resourceLinks } from "@/lib/api";
import type { Task, TaskType } from "@/lib/types";

const TYPE: Record<TaskType, { icon: typeof BookOpen; label: string }> = {
  learn: { icon: BookOpen, label: "Learn" },
  practice: { icon: Dumbbell, label: "Practice" },
  build: { icon: Hammer, label: "Build" },
};

const ghostLink =
  "inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-medium text-secondary transition-colors duration-[250ms] hover:bg-subtle-bg";

export function TaskRow({ task, onToggle, week, note }: { task: Task; onToggle: () => void; week?: number; note?: React.ReactNode }) {
  const t = TYPE[task.type];
  const Icon = t.icon;
  const links = resourceLinks(task.resourceQuery);
  return (
    <div className={`flex items-start gap-3 rounded-[10px] border px-3 py-3 transition-colors duration-[250ms] ${task.done ? "border-border bg-subtle-bg" : "border-border bg-surface hover:bg-subtle-bg"}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={!!task.done}
        aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
        onClick={onToggle}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-[250ms] cursor-pointer ${task.done ? "border-success bg-success" : "border-muted bg-surface hover:border-secondary"}`}
      >
        {task.done && (
          <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
            <Check size={14} strokeWidth={3} className="text-surface" />
          </motion.span>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3">
          <p className={`text-[15px] leading-[1.5] ${task.done ? "text-muted line-through" : ""}`}>{task.title}</p>
          {note}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5"><Icon size={18} strokeWidth={1.75} />{t.label}</span>
          <span className="font-mono">{task.estHours} h</span>
          <span className="rounded-full bg-subtle-bg px-2.5 py-0.5">{task.skill}</span>
          {week !== undefined && <span className="font-mono">WK {String(week).padStart(2, "0")}</span>}
        </div>
        <div className="mt-1 -ml-2.5 flex flex-wrap">
          <a href={links.youtube} target="_blank" rel="noopener noreferrer" className={ghostLink}>
            <CirclePlay size={18} strokeWidth={1.75} />YouTube
          </a>
          <a href={links.google} target="_blank" rel="noopener noreferrer" className={ghostLink}>
            <Search size={18} strokeWidth={1.75} />Google
          </a>
        </div>
      </div>
    </div>
  );
}
