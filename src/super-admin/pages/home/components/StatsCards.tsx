import { TrendingUp, Store, FileText, AlertCircle } from "lucide-react";
import type { DashboardKpis, DashboardSummary } from "@/super-admin/services/dashboard.service";

interface Props {
  kpis?: DashboardKpis;
  summary?: DashboardSummary;
}

export function StatsCards({ kpis, summary }: Props) {
  const fmt = (n: number) => n.toLocaleString("en-US");

  const cards = [
    {
      label: "الإيراد الشهري MRR",
      value: kpis ? fmt(kpis.mrr.amount) : "—",
      sub: kpis?.mrr.change_percent != null
        ? `${kpis.mrr.change_percent > 0 ? "▲" : "▼"} ${Math.abs(kpis.mrr.change_percent)}% ${kpis.mrr.comparison_label ?? ""}`
        : "لا توجد بيانات مقارنة",
      progress: kpis ? Math.min((kpis.mrr.amount / 50000) * 100, 100) : 0,
      icon: TrendingUp,
      bg: "bg-indigo-500",
    },
    {
      label: "محلات مدفوعة",
      value: kpis ? String(kpis.paid_subscribers.count) : "—",
      sub: kpis ? `+ ${kpis.paid_subscribers.trial_count} في التجربة` : "—",
      progress: kpis ? Math.min((kpis.paid_subscribers.count / 20) * 100, 100) : 0,
      icon: Store,
      bg: "bg-amber-400",
    },
    {
      label: "فواتير هذا الشهر",
      value: kpis ? fmt(kpis.subscriber_invoices_this_month.count) : "—",
      sub: kpis?.subscriber_invoices_this_month.zatca_acceptance_percent != null
        ? `قبلتها ${kpis.subscriber_invoices_this_month.zatca_acceptance_percent}% زاتكا`
        : "لا توجد فواتير بعد",
      progress: kpis?.subscriber_invoices_this_month.zatca_acceptance_percent ?? 0,
      icon: FileText,
      bg: "bg-violet-500",
    },
    {
      label: "مستحقات متأخرة",
      value: kpis ? fmt(kpis.overdue.amount) : "—",
      sub: kpis?.overdue.subscribers_count
        ? `${kpis.overdue.subscribers_count} محل · ${kpis.overdue.oldest_days ?? 0} أيام`
        : summary ? `${summary.subscribers_count} محل · ${summary.branches_count} فرع` : "لا يوجد تأخير",
      progress: kpis ? Math.min((kpis.overdue.amount / 5000) * 100, 100) : 0,
      icon: AlertCircle,
      bg: "bg-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-5">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-2xl p-5 text-white ${c.bg}`}
          style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}
        >
          <div className="flex items-center gap-3 mb-3">
            <p className="flex-1 text-[11px] font-medium text-white/70 text-right">{c.label}</p>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <c.icon className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-extrabold tracking-tight text-right mb-3">{c.value}</p>
          <div className="h-1.5 w-full rounded-full bg-white/20">
            <div className="h-1.5 rounded-full bg-white/60" style={{ width: `${c.progress}%` }} />
          </div>
          <p className="mt-2 text-[11px] text-white/60 text-right">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
