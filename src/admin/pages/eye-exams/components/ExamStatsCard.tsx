import { cn } from "@/shared/lib/utils";
import type { PrescriptionKPIs } from "@/admin/services/prescriptions.service";

export function ExamStatsCard({ kpis }: { kpis?: PrescriptionKPIs }) {
  if (!kpis) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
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
      label: "فحوصات اليوم",
      value: kpis.today,
      sub: `${kpis.today_final} نهائي، ${kpis.today_draft} مسودة`,
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-100",
      valueColor: "text-indigo-700",
      subColor: "text-indigo-500",
    },
    {
      label: "هذا الشهر",
      value: kpis.month,
      sub: "",
      bgColor: "bg-slate-50",
      borderColor: "border-slate-100",
      valueColor: "text-slate-800",
      subColor: "",
    },
    {
      label: "تحولت لطلب نظارة",
      value: `${kpis.conversion_pct}%`,
      sub: "معدل التحويل",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-100",
      valueColor: "text-emerald-700",
      subColor: "text-emerald-600",
    },
    {
      label: "بانتظار الفحص الآن",
      value: kpis.waiting,
      sub: "",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-100",
      valueColor: "text-amber-700",
      subColor: "",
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
