import { Card } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string | number;
  subText?: string;
}

export function StatCard({ title, value, subText }: StatCardProps) {
  return (
    <Card>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-100">{value}</p>
      {subText ? <p className="mt-1 text-xs text-slate-500">{subText}</p> : null}
    </Card>
  );
}
