import { CheckCircle2 } from "lucide-react";
import { Card, CardHeader, EmptyState } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

export function AlertsPanel({ data }: { data: DashboardData }) {
  const alerts = data.alerts;
  
  return (
    <Card>
      <CardHeader title="يحتاج انتباهك" count={alerts.length} countTone="red" />

      {alerts.length === 0 ? (
        <EmptyState icon={CheckCircle2} text="لا توجد تنبيهات" />
      ) : (
        <ul className="flex-1 space-y-2">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{alert.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{alert.sub}</p>
              </div>
              {alert.badge && (
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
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
