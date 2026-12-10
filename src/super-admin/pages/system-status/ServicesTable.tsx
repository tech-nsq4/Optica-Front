import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { HealthCheck } from "@/super-admin/services/health.service";
import { checkName, statusConfig, actionLabel } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  checks: HealthCheck[];
  loading?: boolean;
  onRunAction: (check: HealthCheck) => void;
  runningKey?: string | null;
}

export function ServicesTable({ checks, loading, onRunAction, runningKey }: Props) {
  return (
    <div className="card overflow-hidden bg-white" style={{ boxShadow: SHADOW }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {["الخدمة", "الحالة", "المؤشر", "التفاصيل", ""].map((h) => (
                <th
                  key={h}
                  className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}>
                  <td colSpan={5} className="border border-slate-200 px-4 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading && checks.length === 0 && (
              <tr>
                <td colSpan={5} className="border border-slate-200 p-10 text-center text-sm text-slate-400">
                  لا توجد بيانات
                </td>
              </tr>
            )}

            {!loading &&
              checks.map((c) => {
                const cfg = statusConfig(c.status);
                const firstAction = c.actions?.[0];
                const isRunning = runningKey === c.key;
                return (
                  <tr key={c.key} className="transition hover:bg-slate-50">
                    <td className="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800">
                      {checkName(c)}
                    </td>
                    <td className="border border-slate-200 px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          cfg.color,
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="border border-slate-200 px-4 py-3 text-sm font-mono font-semibold text-slate-700">
                      {c.metric ?? "—"}
                    </td>
                    <td className="border border-slate-200 px-4 py-3 text-xs text-slate-500" dir="auto">
                      {c.detail || "—"}
                    </td>
                    <td className="border border-slate-200 px-4 py-3 text-center">
                      {firstAction && (
                        <button
                          onClick={() => onRunAction(c)}
                          disabled={isRunning}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition cursor-pointer hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                        >
                          {isRunning && <Loader2 className="h-3 w-3 animate-spin" />}
                          {actionLabel(firstAction)}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
