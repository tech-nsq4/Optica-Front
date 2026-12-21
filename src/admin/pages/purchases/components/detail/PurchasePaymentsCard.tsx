import { Plus, DollarSign } from "lucide-react";
import type { PurchasePayment } from "@/admin/services/purchases.service";
import { formatAmount, formatDateTime } from "../../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchasePaymentsCard({
  payments,
  onAddPayment,
  canAddPayment,
}: {
  payments: PurchasePayment[];
  onAddPayment: () => void;
  canAddPayment: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-700">المدفوعات</h3>
        {canAddPayment && (
          <button
            onClick={onAddPayment}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            إضافة
          </button>
        )}
      </div>

      {!payments.length ? (
        <div className="py-6 text-center">
          <DollarSign className="h-10 w-10 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-400">لا توجد دفعات</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="rounded-lg border border-slate-100 bg-slate-50 p-3"
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span
                  className="text-sm font-bold text-emerald-600 tabular-nums"
                  dir="ltr"
                >
                  {formatAmount(payment.amount)} ر.س
                </span>
                <span className="text-xs text-slate-500">
                  {payment.method_label}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-1">
                {formatDateTime(payment.paid_at)}
              </p>
              {payment.reference && (
                <p className="text-xs text-slate-500 font-mono">
                  {payment.reference}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
