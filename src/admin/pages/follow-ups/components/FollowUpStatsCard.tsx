import { cn } from "@/shared/lib/utils";
import type { FollowUpKPIs } from "@/admin/services/followups.service";

export function FollowUpStatsCard({ kpis }: { kpis?: FollowUpKPIs }) {
  if (!kpis) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div className="h-4 w-24 bg-slate-200 rounded animate-pulse mb-3" />
            <div className="h-9 w-16 bg-slate-200 rounded animate-pulse mb-2" />
            <div className="h-3 w-20 bg-slate-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: "مفتوحة",
      value: kpis.open,
      sub: "",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-100",
      valueColor: "text-indigo-700",
      subColor: "text-indigo-500",
    },
    {
      label: "لديها سلة معلقة",
      value: kpis.open_with_hold,
      sub: "",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-100",
      valueColor: "text-amber-700",
      subColor: "",
    },
    {
      label: "مبيعات تمت",
      value: kpis.sold_today,
      sub: "",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-100",
      valueColor: "text-emerald-700",
      subColor: "text-emerald-600",
    },
    {
      label: "مغلقة هذا الشهر",
      value: kpis.closed_month,
      sub: kpis.sold_today_total 
        ? `إجمالي: ${((kpis.sold_today_total ?? 0) / 100).toLocaleString("ar-SA", { 
            minimumFractionDigits: 0, 
            maximumFractionDigits: 2 
          })} ر.س` 
        : "",
      bgColor: "bg-slate-50",
      borderColor: "border-slate-100",
      valueColor: "text-slate-800",
      subColor: "text-slate-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className={cn("rounded-xl p-5 border text-right", s.bgColor, s.borderColor)}>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">{s.label}</p>
          <p className={cn("text-4xl font-extrabold leading-none mb-2", s.valueColor)}>{s.value}</p>
          {s.sub && <p className={cn("text-xs font-medium", s.subColor)}>{s.sub}</p>}
        </div>
      ))}
    </div>
  );
}
