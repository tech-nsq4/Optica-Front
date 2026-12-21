import { Building2 } from "lucide-react";
import { Card, CardHeader, EmptyState, CURRENCY, moneyFromHalalas } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

export function BranchesRevenue({ data }: { data: DashboardData }) {
  const branches = data.branches;
  const max = branches.reduce((m, b) => Math.max(m, b.total_30d), 1);

  return (
    <Card>
      <CardHeader
        title="الفروع"
        icon={Building2}
        aside={
          <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-400 ring-1 ring-slate-100">
            آخر 30 يوماً
          </span>
        }
      />

      {branches.length === 0 ? (
        <EmptyState icon={Building2} text="لا توجد بيانات" />
      ) : (
        <ul className="flex-1 space-y-5">
          {branches.map((branch) => {
            const pct = Math.round((branch.total_30d / max) * 100);
            return (
              <li key={branch.id}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-semibold text-slate-800">{branch.name}</span>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-slate-700">
                    {moneyFromHalalas(branch.total_30d)}{" "}
                    <span className="text-xs font-medium text-slate-400">{CURRENCY}</span>
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={branch.name}
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-violet-500 transition-[width] duration-700 motion-reduce:transition-none"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}