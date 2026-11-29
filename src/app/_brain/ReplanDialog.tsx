"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Dialog } from "@/components/ui/Dialog";
import { Slider } from "@/components/ui/Slider";
import { useToast } from "@/components/ui/Toast";
import { postJSON } from "@/lib/api";
import { allTasks, planWeekByDate, progressSummary } from "@/lib/progress";
import { useSkillSetu } from "@/lib/store";
import type { ReplanResult } from "@/lib/types";

const QUICK = ["I'm behind", "I'm ahead", "Exams this month", "Found a topic hard", "Want more projects"];

/** "I'm behind / ahead — re-plan" dialog. Mount it only while open so it re-initialises from the store. */
export function ReplanDialog({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const profile = useSkillSetu((s) => s.profile);
  const gap = useSkillSetu((s) => s.gap);
  const roadmap = useSkillSetu((s) => s.roadmap);
  const activity = useSkillSetu((s) => s.activity);
  const setRoadmap = useSkillSetu((s) => s.setRoadmap);

  const totalWeeks = roadmap?.totalWeeks ?? 1;
  // Default to whichever is later: the week by calendar, or the first week with open tasks.
  const [week, setWeek] = useState(() =>
    Math.max(planWeekByDate(activity, totalWeeks) ?? 1, progressSummary(roadmap, activity).currentWeek),
  );
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!profile || !gap || !roadmap) return null;

  const doneIds = allTasks(roadmap).filter((t) => t.done).map((t) => t.id);
  const toggleTag = (t: string) => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const fullNote = [...tags, note.trim()].filter(Boolean).join(". ");
      const res = await postJSON<ReplanResult>("/api/replan", {
        profile,
        gap,
        roadmap,
        completedTaskIds: doneIds,
        currentWeek: week,
        note: fullNote,
      });
      setRoadmap(res.roadmap, res.changeSummary);
      toast("Your roadmap has been re-planned.", "success");
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Re-plan failed. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open
      onClose={loading ? () => {} : onClose}
      title="Re-plan your roadmap"
      description={`Your ${doneIds.length} completed ${doneIds.length === 1 ? "task stays" : "tasks stay"}. We rebalance the rest to fit ${roadmap.hoursPerWeek} h a week.`}
    >
      <div className="space-y-5">
        <Slider
          label="Which week are you in now?"
          value={week}
          min={1}
          max={totalWeeks}
          onChange={setWeek}
          valueLabel={`WK ${String(week).padStart(2, "0")}`}
          minLabel="WK 01"
          maxLabel={`WK ${String(totalWeeks).padStart(2, "0")}`}
        />
        <div>
          <p className="text-sm font-medium">What&apos;s going on?</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK.map((t) => <Chip key={t} label={t} selected={tags.includes(t)} onClick={() => toggleTag(t)} />)}
          </div>
        </div>
        <div>
          <label htmlFor="replan-note" className="text-sm font-medium">Anything else? <span className="font-normal text-muted">(optional)</span></label>
          <textarea
            id="replan-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 300))}
            rows={3}
            placeholder="e.g. found SQL joins hard, want more practice"
            className="mt-2 w-full resize-none rounded-[10px] border border-border bg-subtle-bg px-3 py-2 text-[15px] leading-[1.5] outline-none transition-colors duration-[250ms] placeholder:text-muted focus:border-secondary focus:bg-surface"
          />
        </div>
        {error && <p className="rounded-[10px] bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={submit} loading={loading} icon={<RefreshCw size={18} strokeWidth={1.75} />}>
            {loading ? "Re-planning…" : "Re-plan my roadmap"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
