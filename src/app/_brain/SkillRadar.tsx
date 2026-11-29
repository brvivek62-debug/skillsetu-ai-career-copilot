"use client";

import {
  Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip,
} from "recharts";

/**
 * Chart palette = DESIGN.md tokens (section C/G). Recharts needs literal colour values for SVG
 * attributes, so this is the only place these hexes appear in Brain pages.
 */
export const CHART = {
  current: "#36C5F0", // primary (cyan): fill 20% + stroke
  required: "#0443B5", // secondary (dark blue): dashed stroke
  start: "#5B5F66", // muted
  grid: "#E6E7E9", // border
  text: "#5B5F66", // muted
  ink: "#111212", // on-surface
  surface: "#FFFFFF",
} as const;

export type RadarDatum = { skill: string; current: number; required: number; start?: number };

const short = (s: string) => (s.length > 16 ? `${s.slice(0, 15)}…` : s);

export function SkillRadar({ data, height = 320, showStart = false }: { data: RadarDatum[]; height?: number; showStart?: boolean }) {
  if (data.length < 3) {
    return <p className="py-10 text-center text-[13px] text-muted">Not enough skills to draw a radar.</p>;
  }
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <RadarChart data={data.map((d) => ({ ...d, label: short(d.skill) }))} outerRadius="72%">
          <PolarGrid stroke={CHART.grid} />
          <PolarAngleAxis dataKey="label" tick={{ fill: CHART.text, fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
          <Radar name="Required" dataKey="required" stroke={CHART.required} strokeWidth={1.75} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
          {showStart && (
            <Radar name="Where you started" dataKey="start" stroke={CHART.start} strokeWidth={1} strokeDasharray="2 3" fill="none" isAnimationActive={false} />
          )}
          <Radar name="You now" dataKey="current" stroke={CHART.current} strokeWidth={2} fill={CHART.current} fillOpacity={0.2} animationDuration={250} animationEasing="ease" />
          <Tooltip
            contentStyle={{ background: CHART.surface, border: `1px solid ${CHART.grid}`, borderRadius: 10, color: CHART.ink, fontSize: 13 }}
            labelFormatter={(_, p) => (p?.[0]?.payload as RadarDatum | undefined)?.skill ?? ""}
          />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, color: CHART.text }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
