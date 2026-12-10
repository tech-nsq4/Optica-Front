import { Download } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { PRESETS } from "../types";
import type { ReportParams } from "@/admin/services/reports.service";
import { SHADOW } from "./shared";

interface ReportsHeaderProps {
  preset: ReportParams["preset"];
  setPreset: (val: ReportParams["preset"]) => void;
  onExport: () => void;
  canExport: boolean;
}

export function ReportsHeader({
  preset,
  setPreset,
  onExport,
  canExport,
}: ReportsHeaderProps) {
  return (
    <div
      className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-800">التقارير</h1>
          <p className="text-xs text-slate-400 mt-1">
            تقارير المبيعات، الضريبة، أداء الموظفين، والمخزون.
          </p>
        </div>
        <button
          type="button"
          onClick={onExport}
          disabled={!canExport}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="h-4 w-4 text-slate-400" />
          تصدير CSV
        </button>
      </div>

      {/* Preset Filter */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(p => (
          <button
            type="button"
            key={p.key}
            onClick={() => setPreset(p.key)}
            aria-pressed={preset === p.key}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer",
              preset === p.key
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
