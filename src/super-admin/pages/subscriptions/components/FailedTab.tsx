import { cn } from "@/shared/lib/utils";
import { useFailedPayments, useRetryInvoice } from "@/super-admin/hooks/useBilling";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function FailedTab() {
  const { data, isLoading }  = useFailedPayments();
  const retryInvoice         = useRetryInvoice();
  const failedPayments       = data?.data.failed_payments ?? [];

  if (isLoading) return (
    <div className="flex items-center justify-center py-16">
      <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {["المحل", "المبلغ", "السبب", "المحاولات", "الحالة", ""].map(h => (
                <th key={h} className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {failedPayments.length === 0 ? (
              <tr>
                <td colSpan={6} className="border border-slate-200 px-4 py-16 text-center text-sm text-slate-400">
                  لا توجد مدفوعات فاشلة
                </td>
              </tr>
            ) : failedPayments.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50 transition">
                <td className="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800">{f.subscriber_name ?? "—"}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm font-mono font-semibold text-slate-700">
                  {f.amount != null ? (f.amount / 100).toLocaleString("en-US") : "—"} ر.س
                </td>
                <td className="border border-slate-200 px-4 py-3 text-sm text-slate-600">{f.reason ?? "—"}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm text-slate-500">{f.attempts_count ?? "—"}</td>
                <td className="border border-slate-200 px-4 py-3">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-red-50 text-red-500")}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {f.status}
                  </span>
                </td>
                <td className="border border-slate-200 px-4 py-3">
                  <button
                    onClick={() => retryInvoice.mutate(f.id)}
                    disabled={retryInvoice.isPending}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    إعادة المحاولة
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400 text-right px-1">
        سياسة التحصيل: محاولة يومياً 4 أيام، ثم تنبيه، ثم بعد 14 يوماً يصبح الحساب للقراءة فقط.
      </p>
    </div>
  );
}
