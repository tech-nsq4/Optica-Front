import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardHeader, EmptyState, scrollbar } from "./shared";
import { cn } from "@/shared/lib/utils";
import type { DashboardData } from "@/admin/services/dashboard.service";

export function AlertsPanel({ data }: { data: DashboardData }) {
  const alerts = data.alerts;

  return (
    <Card>
      <CardHeader title="يحتاج انتباهك" icon={AlertTriangle} count={alerts.length} countTone="red" />

      {alerts.length === 0 ? (
        <EmptyState icon={CheckCircle2} text="لا توجد تنبيهات" />
      ) : (
        <ul className={cn("max-h-[320px] flex-1 space-y-2", scrollbar)}>
          {alerts.map((alert, i) => (
            <li
              key={`${alert.id ?? alert.type}-${i}`}
              className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 transition hover:bg-slate-50/70"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{alert.title}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">{alert.sub}</p>
              </div>
              {alert.badge && (
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {alert.badge}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}