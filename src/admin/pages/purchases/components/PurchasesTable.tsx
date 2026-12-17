import { cn } from "@/shared/lib/utils";
import type { PurchaseInvoice } from "@/admin/services/purchases.service";
import { StatusBadge } from "./StatusBadge";
import { Package } from "lucide-react";
import { formatAmount, formatDate } from "../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface Meta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export function PurchasesTable({
  purchases,
  isLoading,
  onRowClick,
}: {
  purchases: PurchaseInvoice[];
  isLoading: boolean;
  meta?: Meta;
  onRowClick: (id: number) => void;
}) {
  if (isLoading) {
    return (
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        <div className="p-8 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="mt-3 text-sm text-slate-400">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!purchases.length) {
    return (
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        <div className="p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
            <Package className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-800">
            لا توجد فواتير شراء
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            ابدأ بإنشاء أول فاتورة شراء
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden"
      style={{ boxShadow: SHADOW }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {["رقم الفاتورة", "المورد", "التاريخ", "الإجمالي", "المدفوع", "المتبقي", "الحالة"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-right text-xs font-semibold text-slate-600"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr
                key={purchase.id}
                onClick={() => onRowClick(purchase.id)}
                className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition"
              >
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-800">
                    {purchase.number}
                  </p>
                  {purchase.supplier_invoice_no && (
                    <p className="text-xs text-slate-400 font-mono">
                      {purchase.supplier_invoice_no}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-slate-700">
                    {purchase.supplier?.name ?? "—"}
                  </p>
                  {purchase.supplier?.phone && (
                    <p className="text-xs text-slate-400 font-mono" dir="ltr">
                      {purchase.supplier.phone}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm text-slate-600 tabular-nums">
                    {formatDate(purchase.invoice_date)}
                  </p>
                  {purchase.due_date && (
                    <p className="text-xs text-slate-400">
                      استحقاق: {formatDate(purchase.due_date)}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-bold text-slate-800 tabular-nums" dir="ltr">
                    {formatAmount(purchase.total)} ر.س
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-emerald-600 tabular-nums" dir="ltr">
                    {formatAmount(purchase.paid)} ر.س
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      purchase.balance_due > 0 ? "text-amber-600" : "text-slate-400"
                    )}
                    dir="ltr"
                  >
                    {formatAmount(purchase.balance_due)} ر.س
                  </p>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={purchase.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
