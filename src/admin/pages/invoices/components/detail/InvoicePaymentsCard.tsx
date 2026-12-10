import { CreditCard, Banknote, Smartphone } from "lucide-react";
import type { InvoicePayment } from "@/admin/services/invoices.service";
import { formatAmount } from "../../helpers";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function PayMethodIcon({ method }: { method: string }) {
  const m = method.toLowerCase();
  if (
    m === "card" ||
    m.includes("بطاقة") ||
    m.includes("مدى") ||
    m.includes("فيزا")
  ) {
    return <CreditCard className="h-4 w-4 text-indigo-500" />;
  }
  if (m === "cash" || m.includes("نقد")) {
    return <Banknote className="h-4 w-4 text-emerald-500" />;
  }
  return <Smartphone className="h-4 w-4 text-slate-400" />;
}

export function InvoicePaymentsCard({
  payments,
  currency,
}: {
  payments: InvoicePayment[];
  currency: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">
        المدفوعات
      </h3>
      <div className="space-y-2">
        {payments.map(p => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
          >
            <span className="text-sm font-bold text-slate-800 font-mono">
              {formatAmount(p.amount, currency)}
            </span>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-700 capitalize">
                  {p.method}
                </p>
                {p.reference && (
                  <p className="text-[11px] text-slate-400">{p.reference}</p>
                )}
              </div>
              <PayMethodIcon method={p.method} />
            </div>
          </div>
        ))}
        {payments.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">
            لا توجد مدفوعات مسجّلة
          </p>
        )}
      </div>
    </div>
  );
}
