import { Loader2, AlertCircle } from "lucide-react";
import { usePlan } from "@/admin/hooks/useSettings";
import { SHADOW } from "../settingsData";
import { BUSINESS_TIMEZONE } from "@/shared/utils/date";

const STATUS_LABEL: Record<string, string> = {
  active:    "نشطة",
  trial:     "تجريبية",
  cancelled: "ملغاة",
  expired:   "منتهية",
  suspended: "موقوفة",
};

const STATUS_COLOR: Record<string, string> = {
  active:    "bg-emerald-50 text-emerald-600",
  trial:     "bg-indigo-50 text-indigo-600",
  cancelled: "bg-rose-50 text-rose-500",
  expired:   "bg-slate-100 text-slate-500",
  suspended: "bg-amber-50 text-amber-600",
};

const INV_STATUS_COLOR: Record<string, string> = {
  paid:    "bg-emerald-50 text-emerald-600",
  pending: "bg-amber-50 text-amber-600",
  failed:  "bg-rose-50 text-rose-500",
};

function formatMoney(halalas: number) {
  return (halalas / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric", month: "long", day: "numeric",
    timeZone: BUSINESS_TIMEZONE,
  }).format(new Date(iso));
}

export function SubscriptionTab() {
  const { data, isLoading, isError } = usePlan();

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (isError || !data?.data?.subscription) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 text-slate-400">
        <AlertCircle className="h-7 w-7 text-rose-400" />
        <p className="text-sm">تعذّر تحميل بيانات الاشتراك</p>
      </div>
    );
  }

  const { subscription: sub, invoices } = data.data;
  const statusLabel = STATUS_LABEL[sub.status] ?? sub.status;
  const statusColor = STATUS_COLOR[sub.status] ?? "bg-slate-100 text-slate-500";
  const renewDate = sub.renews_at ?? sub.trial_ends_at;
  const perBranch = sub.branch_count > 0
    ? formatMoney(sub.monthly_amount / sub.branch_count)
    : "—";

  return (
    <div className="grid grid-cols-5 gap-5">
      {/* الباقة الحالية */}
      <div className="col-span-2 rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-4">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}>
            ● {statusLabel}
          </span>
          <h2 className="text-sm font-bold text-slate-800">الاشتراك</h2>
        </div>

        <div className="space-y-2.5 text-sm text-right">
          <div className="flex justify-between">
            <span className="text-slate-700 font-semibold">
              {formatMoney(sub.monthly_amount)} / شهر
            </span>
            <span className="text-slate-400">
              {perBranch} ر.س × {sub.branch_count}{" "}
              {sub.branch_count === 1 ? "فرع" : "فروع"}
            </span>
          </div>

          {renewDate && (
            <div className="flex justify-between">
              <span className="text-slate-700">{formatDate(renewDate)}</span>
              <span className="text-slate-400">
                {sub.renews_at ? "التجديد القادم" : "نهاية التجربة"}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-slate-700">
              {sub.payment_method_label ?? "—"}
            </span>
            <span className="text-slate-400">طريقة الدفع</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-700 font-semibold">
              {sub.plan.name_ar}
            </span>
            <span className="text-slate-400">الباقة</span>
          </div>
        </div>

        <div className="flex gap-2 mt-5">
          <button
            type="button"
            className="text-sm text-red-400 hover:text-red-500 transition cursor-pointer"
          >
            إلغاء الاشتراك
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            مقارنة الباقات
          </button>
        </div>
      </div>

      {/* فواتير الاشتراك */}
      <div className="col-span-3 rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 text-right">فواتير الاشتراك</h2>
        </div>

        {invoices.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-slate-400 text-sm">
            لا توجد فواتير حتى الآن
          </div>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <tbody className="divide-y divide-slate-50">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-3 font-mono text-xs text-indigo-500">{inv.id}</td>
                  <td className="px-5 py-3 text-slate-600">{formatDate(inv.created_at)}</td>
                  <td className="px-5 py-3 font-bold text-slate-800">
                    {formatMoney(inv.amount)}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${INV_STATUS_COLOR[inv.status] ?? "bg-slate-100 text-slate-500"}`}>
                      ● {inv.status === "paid" ? "مدفوعة" : inv.status === "pending" ? "معلقة" : inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
