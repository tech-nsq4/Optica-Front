import type { PurchaseInvoice } from "@/admin/services/purchases.service";
import { useHasPermission } from "@/admin/hooks/usePermissions";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

export function PurchaseTotalsCard({ purchase }: { purchase: PurchaseInvoice }) {
  const canViewCost = useHasPermission("inventory.view_cost");
  return (
    <div
      className="rounded-2xl bg-white p-5"
      style={{ boxShadow: SHADOW }}
    >
      <h3 className="text-sm font-bold text-slate-700 mb-4">الإجماليات</h3>
      
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">المجموع الفرعي</span>
          <span className="text-sm font-semibold text-slate-700 tabular-nums" dir="ltr">
            {formatAmount(purchase.subtotal)} ر.س
          </span>
        </div>

        {purchase.discount > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">الخصم</span>
            <span className="text-sm font-semibold text-rose-600 tabular-nums" dir="ltr">
              - {formatAmount(purchase.discount)} ر.س
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">الضريبة ({purchase.tax_rate}%)</span>
          <span className="text-sm font-semibold text-slate-700 tabular-nums" dir="ltr">
            {formatAmount(purchase.vat)} ر.س
          </span>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-800">الإجمالي</span>
          <span className="text-lg font-bold text-slate-800 tabular-nums" dir="ltr">
            {formatAmount(purchase.total)} ر.س
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">المدفوع</span>
          <span className="text-sm font-semibold text-emerald-600 tabular-nums" dir="ltr">
            {formatAmount(purchase.paid)} ر.س
          </span>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-800">المتبقي</span>
          <span className="text-lg font-bold text-amber-600 tabular-nums" dir="ltr">
            {formatAmount(purchase.balance_due)} ر.س
          </span>
        </div>

        {canViewCost && purchase.returned != null && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">إجمالي المرتجعات</span>
            <span className="text-sm font-semibold text-rose-600 tabular-nums" dir="ltr">
              {formatAmount(purchase.returned)} ر.س
            </span>
          </div>
        )}

        {canViewCost && purchase.remaining != null && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">المتبقي بعد المرتجعات</span>
            <span className="text-sm font-semibold text-slate-700 tabular-nums" dir="ltr">
              {formatAmount(purchase.remaining)} ر.س
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
