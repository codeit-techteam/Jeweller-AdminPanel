"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AnalyticsPreset } from "@/types/analytics";

const PRESETS: { id: AnalyticsPreset; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "custom", label: "Custom" },
];

interface DateRangeFilterProps {
  preset: AnalyticsPreset;
  from?: string;
  to?: string;
  onPresetChange: (preset: AnalyticsPreset) => void;
  onCustomChange: (from: string, to: string) => void;
}

export function DateRangeFilter({
  preset,
  from,
  to,
  onPresetChange,
  onCustomChange,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPresetChange(p.id)}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-xs font-medium transition",
            preset === p.id
              ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
              : "border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200",
          )}
        >
          {p.label}
        </button>
      ))}
      {preset === "custom" ? (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="date"
            value={from?.slice(0, 10) ?? ""}
            onChange={(e) => onCustomChange(new Date(e.target.value).toISOString(), to ?? new Date().toISOString())}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
          />
          <span className="text-slate-500">→</span>
          <input
            type="date"
            value={to?.slice(0, 10) ?? ""}
            onChange={(e) => onCustomChange(from ?? new Date().toISOString(), new Date(e.target.value).toISOString())}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
          />
        </motion.div>
      ) : null}
    </div>
  );
}
