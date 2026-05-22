"use client";

import { motion } from "framer-motion";
import { Activity, Clock, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/card";

interface RealtimeStripProps {
  onlineUsers: number;
  activeBoutiques: number;
  pendingApprovals: number;
}

export function RealtimeStrip({ onlineUsers, activeBoutiques, pendingApprovals }: RealtimeStripProps) {
  const items = [
    { label: "Online users", value: onlineUsers, icon: Activity },
    { label: "Active boutiques", value: activeBoutiques, icon: Clock },
    { label: "Pending approvals", value: pendingApprovals, icon: ShieldAlert },
  ];

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="flex items-center gap-3 border-amber-500/20 bg-slate-900/80">
              <div className="rounded-lg bg-amber-500/15 p-2">
                <Icon className="h-4 w-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <motion.p
                  key={item.value}
                  className="text-xl font-semibold text-amber-200"
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                >
                  {item.value}
                </motion.p>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
