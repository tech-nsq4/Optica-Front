import { Download, TrendingUp, AlertCircle, Clock, Gift } from "lucide-react";
import { useBillingSummary } from "@/super-admin/hooks/useBilling";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const cardStyles = [
  { bg: "bg-indigo-500", icon: TrendingUp },
  { bg: "bg-sky-500",    icon: Clock },
  { bg: "bg-red-500",    icon: AlertCircle },
  { bg: "bg-emerald-500",icon: Gift },
];

const fmt = (n: number) => n.toLocaleString("en-US");

export function SubsHeader() {
  const { data } = useBillingSummary();
  const d = data?.data;

  const stats = [
    {
      label: "محصّل هذا الشهر",
      value: d ? fmt(d.collected_this_month.amount / 100) : "—",
      sub: d ? `من ${fmt(d.collected_this_month.due_amount / 100)} مستحق` : "",
    },
    {
      label: "بانتظار التجديد",
      value: d ? fmt(d.pending_renewals.amount / 100) : "—",
      sub: d ? `${d.pending_renewals.subscribers_count} محل · خلال ${d.pending_renewals.window_days} يوماً` : "",
    },
    {
      label: "مدفوعات فاشلة",
      value: d ? String(d.failed_payments_count) : "—",
      sub: "",
    },
    {
      label: "أرصدة وخصومات ممنوحة",
      value: d ? fmt(d.credits_granted.amount / 100) : "—",
      sub: "",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between rounded-2xl bg-white px-5 py-4" style={{ boxShadow: SHADOW }}>
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-800">الاشتراكات والمدفوعات</h1>
          <p className="mt-0.5 text-xs text-slate-400">فواتير الاشتراك تصدرها المنصة باسم نسق وتُبلَّغ لزاتكا.</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer active:scale-95">
          <Download className="h-4 w-4" />
          تصدير للمحاسب
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s, i) => {
          const { bg, icon: Icon } = cardStyles[i];
          return (
            <div key={i} className={`rounded-2xl p-5 text-white ${bg}`}
              style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
              <div className="flex items-center justify-end gap-3 mb-3">
                <p className="text-[11px] font-medium text-white/70 flex-1 text-right">{s.label}</p>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-extrabold tracking-tight text-right">{s.value}</p>
              {s.sub && <p className="mt-2 text-[11px] text-white/60 text-right">{s.sub}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
