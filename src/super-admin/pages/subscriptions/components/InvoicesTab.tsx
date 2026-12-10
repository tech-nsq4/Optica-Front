import { cn } from "@/shared/lib/utils";
import { useInvoices } from "@/super-admin/hooks/useBilling";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const statusConfig: Record<string, { label: string; color: string }> = {
  paid:    { label: "مدفوعة",     color: "bg-emerald-50 text-emerald-600" },
  failed:  { label: "فشل الخصم", color: "bg-red-50 text-red-500" },
  pending: { label: "انتظار",     color: "bg-amber-50 text-amber-600" },
  overdue: { label: "متأخرة",     color: "bg-red-50 text-red-500" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "short", year: "numeric" });
}

export function InvoicesTab() {
  const { data, isLoading, isError } = useInvoices();
  const invoices = data?.data.invoices ?? [];
  const total    = data?.meta.total ?? 0;

  if (isLoading) return (
    <div className="card p-16 flex items-center justify-center" style={{ boxShadow: SHADOW }}>
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto mb-3" />
        <p className="text-sm text-slate-500">جارٍ التحميل...</p>
      </div>
    </div>
  );

  if (isError) return (
    <div className="card p-16 text-center" style={{ boxShadow: SHADOW }}>
      <p className="text-sm text-red-500">تعذّر تحميل الفواتير</p>
    </div>
  );

  return (
    <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-slate-50">
            {["الفاتورة", "المحل", "التاريخ", "المبلغ", "الحالة"].map(h => (
              <th key={h} className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr>
              <td colSpan={5} className="border border-slate-200 px-4 py-16 text-center text-sm text-slate-400">
                لا توجد فواتير بعد
              </td>
            </tr>
          ) : invoices.map((inv) => {
            const st = statusConfig[inv.status] ?? { label: inv.status, color: "bg-slate-100 text-slate-500" };
            return (
              <tr key={inv.id} className="hover:bg-slate-50 transition cursor-pointer">
                <td className="border border-slate-200 px-4 py-3 text-xs font-mono text-slate-500">#{inv.id}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800">{inv.subscriber_name ?? "—"}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm text-slate-600">{formatDate(inv.created_at)}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm font-mono font-semibold text-slate-800">
                  {inv.amount != null ? (inv.amount / 100).toLocaleString("en-US") : "—"} ر.س
                </td>
                <td className="border border-slate-200 px-4 py-3">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", st.color)}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {st.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-400 text-right">
        إجمالي {total} فاتورة
      </div>
    </div>
  );
}
