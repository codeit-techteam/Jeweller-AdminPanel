"use client";

import { Card } from "@/components/ui/card";
import type { RankedItem } from "@/types/analytics";

interface RankedListProps {
  title: string;
  items: RankedItem[];
  emptyLabel?: string;
}

export function RankedList({ title, items, emptyLabel = "No data yet" }: RankedListProps) {
  return (
    <Card className="h-full">
      <h3 className="mb-3 text-sm font-medium text-slate-300">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/40 px-3 py-2 text-sm"
            >
              <span className="truncate text-slate-200">
                <span className="mr-2 text-amber-500/90">#{index + 1}</span>
                {item.label}
              </span>
              <span className="ml-2 shrink-0 font-medium text-amber-400">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
