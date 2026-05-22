"use client";

import { Download, FileText } from "lucide-react";
import { getAnalyticsExportUrl } from "@/lib/api/services/analytics";
import type { DashboardLayer, DateRangeQuery } from "@/types/analytics";

interface ExportToolbarProps {
  layer: DashboardLayer;
  query: DateRangeQuery;
}

export function ExportToolbar({ layer, query }: ExportToolbarProps) {
  const handleExport = (format: "csv" | "pdf") => {
    const url = getAnalyticsExportUrl(layer, format, query);
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_access_token") : null;
    if (token) {
      fetch(url, { headers: { Authorization: `Bearer ${token}` }, credentials: "include" })
        .then((res) => res.blob())
        .then((blob) => {
          const objectUrl = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = objectUrl;
          link.download = `${layer}-analytics.${format}`;
          link.click();
          URL.revokeObjectURL(objectUrl);
        })
        .catch(() => window.open(url, "_blank"));
      return;
    }
    window.open(url, "_blank");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => handleExport("csv")}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-200"
      >
        <Download className="h-3.5 w-3.5" />
        Export CSV
      </button>
      <button
        type="button"
        onClick={() => handleExport("pdf")}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-200"
      >
        <FileText className="h-3.5 w-3.5" />
        Export PDF
      </button>
    </div>
  );
}
