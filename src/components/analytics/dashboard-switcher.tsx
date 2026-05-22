"use client";

import { motion } from "framer-motion";
import { BarChart3, Store, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardLayer } from "@/types/analytics";

const TABS: { id: DashboardLayer; label: string; description: string; icon: typeof BarChart3 }[] = [
  {
    id: "platform",
    label: "Platform Analytics",
    description: "Global marketplace overview",
    icon: BarChart3,
  },
  {
    id: "boutique",
    label: "Boutique Analytics",
    description: "Per-boutique performance",
    icon: Store,
  },
  {
    id: "customer",
    label: "Customer Analytics",
    description: "User behavior & interests",
    icon: Users,
  },
];

interface DashboardSwitcherProps {
  active: DashboardLayer;
  onChange: (layer: DashboardLayer) => void;
}

export function DashboardSwitcher({ active, onChange }: DashboardSwitcherProps) {
  return (
    <motion.div
      className="grid gap-3 md:grid-cols-3"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative overflow-hidden rounded-xl border p-4 text-left transition",
              isActive
                ? "border-amber-500/50 bg-gradient-to-br from-amber-500/15 via-slate-900/90 to-slate-900/70 shadow-lg shadow-amber-500/10"
                : "border-slate-800 bg-slate-900/50 hover:border-slate-700",
            )}
          >
            {isActive ? (
              <motion.div
                layoutId="dashboard-tab-glow"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent"
              />
            ) : null}
            <motion.div
              animate={{ scale: isActive ? 1.05 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Icon className={cn("mb-2 h-5 w-5", isActive ? "text-amber-400" : "text-slate-500")} />
            </motion.div>
            <p className={cn("font-semibold", isActive ? "text-amber-100" : "text-slate-200")}>{tab.label}</p>
            <p className="mt-1 text-xs text-slate-500">{tab.description}</p>
          </button>
        );
      })}
    </motion.div>
  );
}
