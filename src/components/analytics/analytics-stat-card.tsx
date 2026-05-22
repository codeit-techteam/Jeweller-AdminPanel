"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AnalyticsStatCardProps {
  title: string;
  value: string | number;
  subText?: string;
  highlight?: boolean;
}

export function AnalyticsStatCard({ title, value, subText, highlight }: AnalyticsStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card
        className={cn(
          "relative overflow-hidden",
          highlight && "border-amber-500/40 bg-gradient-to-br from-amber-500/10 via-slate-900/80 to-slate-900/70",
        )}
      >
        {highlight ? (
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/80 to-transparent"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        ) : null}
        <p className="text-sm text-slate-400">{title}</p>
        <p
          className={cn(
            "mt-2 text-3xl font-semibold",
            highlight ? "bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent" : "text-slate-100",
          )}
        >
          {value}
        </p>
        {subText ? <p className="mt-1 text-xs text-slate-500">{subText}</p> : null}
      </Card>
    </motion.div>
  );
}
