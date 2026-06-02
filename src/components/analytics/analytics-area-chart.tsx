"use client";

import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import type { AnalyticsSeriesPoint } from "@/types/analytics";

interface AnalyticsAreaChartProps {
  title: string;
  data?: AnalyticsSeriesPoint[];
  valueFormatter?: (v: number) => string;
  emptyLabel?: string;
}

export function AnalyticsAreaChart({
  title,
  data = [],
  valueFormatter = (v) => String(v),
  emptyLabel = "No data for selected range",
}: AnalyticsAreaChartProps) {
  const chartData = data.map((p) => ({
    label: p.date.slice(5),
    value: p.value,
  }));

  return (
    <Card>
      <h3 className="mb-4 text-sm font-medium text-slate-300">{title}</h3>
      {chartData.length === 0 ? (
        <p className="flex h-56 items-center justify-center text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <motion.div
          className="h-56 w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`fillGold-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={valueFormatter} />
              <Tooltip
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: 8,
                }}
                formatter={(value) => [valueFormatter(Number(value)), "Value"]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#f59e0b"
                fill={`url(#fillGold-${title.replace(/\s/g, "")})`}
                strokeWidth={2}
                animationDuration={800}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </Card>
  );
}
