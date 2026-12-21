import { TrendingUp, DollarSign, AlertCircle, Calendar } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { PurchaseKPIs as KPIsType } from "@/admin/services/purchases.service";
import { formatAmount, formatDate } from "../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchaseKPIs({
  kpis,
  isLoading,
}: {
  kpis?: KPIsType;
  isLoading: boolean;
}) {
  if (isLoading && !kpis) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-xl bg-white p-5 animate-pulse"
            style={{ boxShadow: SHADOW }}
          >
            <div className="h-4 w-20 bg-slate-200 rounded mb-3" />
            <div className="h-8 w-32 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!kpis) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      {/* Month Subtotal */}
      <div className="rounded-xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
          </div>
          <span className="text-xs font-medium text-slate-500">مشتريات الشهر</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-800 tabular-nums" dir="ltr">
            {formatAmount(kpis.month_subtotal)}
          </span>
          <span className="text-xs font-medium text-slate-400">ر.س</span>
        </div>
        {kpis.month_vat > 0 && (
          <p className="text-xs text-slate-400 mt-1">
            + {formatAmount(kpis.month_vat)} ر.س ضريبة
          </p>
        )}
      </div>

      {/* Due to Suppliers */}
      <div className="rounded-xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
            <DollarSign className="h-5 w-5 text-amber-600" />
          </div>
          <span className="text-xs font-medium text-slate-500">مستحق للموردين</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              kpis.due_to_suppliers > 0 ? "text-amber-600" : "text-slate-800"
            )}
            dir="ltr"
          >
            {formatAmount(kpis.due_to_suppliers)}
          </span>
          <span className="text-xs font-medium text-slate-400">ر.س</span>
        </div>
      </div>

      {/* Unpaid Count */}
      <div className="rounded-xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50">
            <AlertCircle className="h-5 w-5 text-rose-600" />
          </div>
          <span className="text-xs font-medium text-slate-500">فواتير غير مدفوعة</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              kpis.unpaid_count > 0 ? "text-rose-600" : "text-slate-800"
            )}
          >
            {kpis.unpaid_count}
          </span>
          <span className="text-xs font-medium text-slate-400">فاتورة</span>
        </div>
      </div>

      {/* Nearest Due */}
      <div className="rounded-xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
            <Calendar className="h-5 w-5 text-blue-600" />
          </div>
          <span className="text-xs font-medium text-slate-500">أقرب موعد استحقاق</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-slate-700">
            {formatDate(kpis.nearest_due, "short")}
          </span>
        </div>
      </div>
    </div>
  );
}
