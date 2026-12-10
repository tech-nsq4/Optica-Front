import { useNavigate } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import type { Subscriber } from "@/super-admin/services/subscribers.service";

interface Props {
  subscribers: Subscriber[];
  total: number;
}

const statusConfig = {
  active:    { label: "نشط",    color: "bg-emerald-50 text-emerald-600" },
  trial:     { label: "تجربة",  color: "bg-indigo-50 text-indigo-600" },
  overdue:   { label: "متأخر",  color: "bg-red-50 text-red-500" },
  suspended: { label: "موقوف",  color: "bg-slate-100 text-slate-500" },
  cancelled: { label: "ملغي",   color: "bg-slate-100 text-slate-400" },
};

export function StoresTable({ subscribers, total }: Props) {
  const navigate = useNavigate();

  const totalMRR = subscribers.reduce((a, s) => a + (s.subscription?.monthly_amount ?? 0), 0);

  return (
    <div className="card overflow-hidden" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            {["المحل", "المالك", "الباقة", "الفروع", "المستخدمون", "فواتير/شهر", "شهرياً", "زاتكا", "الحالة"].map(h => (
              <th key={h} className="px-4 py-3 text-right text-xs font-semibold text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {subscribers.map(s => {
            const st = statusConfig[s.status] ?? statusConfig.suspended;
            const zatcaOk = s.zatca.linked_branches === s.zatca.total_branches;
            const zatcaLabel = `${s.zatca.linked_branches}/${s.zatca.total_branches}`;
            
            // إصلاح عرض الأيام المتبقية
            let badge = st.label;
            if (s.status === "trial" && s.trial_days_remaining != null) {
              const days = Math.floor(Math.abs(s.trial_days_remaining));
              badge = days > 0
                ? `تجربة · ${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`
                : 'تجربة · 0 أيام';
            } else if (s.status === "overdue" && s.past_due_days) {
              const days = Math.floor(Math.abs(s.past_due_days));
              badge = `متأخر ${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`;
            }

            return (
              <tr
                key={s.id}
                onClick={() => navigate(`/stores/${s.id}`)}
                className="hover:bg-slate-50 cursor-pointer transition group"
              >
                <td className="px-4 py-3.5">
                  <p className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition">{s.name}</p>
                  <p className="text-[11px] text-slate-400">{s.slug} · {s.city}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="text-sm text-slate-700">{s.owner.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{s.owner.phone}</p>
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{s.plan.name_ar}</td>
                <td className="px-4 py-3.5 text-sm text-center text-slate-600">{s.branches_count}</td>
                <td className="px-4 py-3.5 text-sm text-center text-slate-600">{s.users_count}</td>
                <td className="px-4 py-3.5 text-sm text-center text-slate-600">{s.invoices_this_month.toLocaleString("en-US")}</td>
                <td className="px-4 py-3.5 text-sm text-center font-semibold text-slate-700">
                  {s.subscription?.monthly_amount.toLocaleString("en-US")}
                </td>
                <td className="px-4 py-3.5 text-center">
                  <span className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    zatcaOk ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-500"
                  )}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", zatcaOk ? "bg-emerald-400" : "bg-orange-400")} />
                    {zatcaLabel}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-center">
                  <span className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    st.color
                  )}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    {badge}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {subscribers.length === 0 && (
        <div className="py-16 text-center text-sm text-slate-400">لا توجد نتائج</div>
      )}

      <div className="border-t border-slate-100 px-4 py-3 flex items-center justify-between">
        <span className="text-xs text-slate-400">إجمالي {total} محل</span>
        <span className="text-xs font-semibold text-slate-600">
          إجمالي الإيراد الشهري: {totalMRR.toLocaleString("en-US")} ر.س
        </span>
      </div>
    </div>
  );
}
