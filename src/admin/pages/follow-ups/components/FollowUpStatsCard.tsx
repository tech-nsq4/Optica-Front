import { Hourglass, ShoppingCart, BadgeCheck, Archive } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { FollowUpKPIs } from "@/admin/services/followups.service";

export function FollowUpStatsCard({ kpis }: { kpis?: FollowUpKPIs }) {
  if (!kpis) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-slate-100" />
        ))}
      </div>
    );
  }

  const salesToday = kpis.sold_today_total
    ? `بقيمة ${(kpis.sold_today_total / 100).toLocaleString("ar-SA", { maximumFractionDigits: 2 })} ر.س`
    : "";

  const stats = [
    { label: "مفتوحة", value: kpis.open, icon: Hourglass, color: "from-indigo-500 to-indigo-800" },
    { label: "لديها سلة معلقة", value: kpis.open_with_hold, icon: ShoppingCart, color: "from-amber-500 to-orange-600" },
    { label: "مبيعات اليوم", value: kpis.sold_today, sub: salesToday, icon: BadgeCheck, color: "from-emerald-500 to-teal-700" },
    { label: "مغلقة هذا الشهر", value: kpis.closed_month, icon: Archive, color: "from-violet-500 to-purple-800" },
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