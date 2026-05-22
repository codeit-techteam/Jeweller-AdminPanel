"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  hint?: string;
}

export function EmptyState({ icon: Icon, title, description, hint }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950/90 p-10"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
      <motion.div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/5 blur-3xl"
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <motion.div className="relative mx-auto flex max-w-md flex-col items-center text-center">
        <motion.div
          className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 shadow-lg shadow-amber-500/10"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          <Icon className="h-7 w-7 text-amber-400" strokeWidth={1.5} />
        </motion.div>

        <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
        {description ? <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p> : null}
        {hint ? (
          <p className="mt-4 rounded-lg border border-slate-800 bg-slate-950/50 px-4 py-2 text-xs text-amber-200/80">
            {hint}
          </p>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
