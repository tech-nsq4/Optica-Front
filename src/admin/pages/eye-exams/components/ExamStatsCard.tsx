import { Eye, CalendarDays, Glasses, Hourglass } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { PrescriptionKPIs } from "@/admin/services/prescriptions.service";

export function ExamStatsCard({ kpis }: { kpis?: PrescriptionKPIs }) {
  if (!kpis) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-slate-100" />
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: "فحوصات اليوم",
      value: kpis.today,
      sub: `${kpis.today_final} نهائي، ${kpis.today_draft} مسودة`,
      icon: Eye,
      color: "from-indigo-500 to-indigo-800",
    },
    { label: "هذا الشهر", value: kpis.month, icon: CalendarDays, color: "from-violet-500 to-purple-800" },
    {
      label: "تحولت لطلب نظارة",
      value: `${kpis.conversion_pct}%`,
      sub: "معدل التحويل",
      icon: Glasses,
      color: "from-emerald-500 to-teal-700",
    },
    { label: "بانتظار الفحص الآن", value: kpis.waiting, icon: Hourglass, color: "from-amber-500 to-orange-600" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, sub, icon: Icon, color }) => (
        <div
          key={label}
          className={cn(
            "relative min-h-36 overflow-hidden rounded-3xl bg-gradient-to-bl p-5 text-right text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl",
            color,
          )}
        >
          <Icon className="absolute -bottom-5 -left-4 h-28 w-28 text-white/15" aria-hidden />
          <div className="relative">
            <p className="text-sm font-semibold text-white/90">{label}</p>
            <p className="mt-3 text-5xl font-extrabold leading-none tabular-nums">{value}</p>
            {sub && <p className="mt-3 inline-block rounded-full bg-black/15 px-3 py-1 text-xs font-bold">{sub}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}