import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { PurchaseInvoice } from "@/admin/services/purchases.service";

const formatSar = (halalas: number) => (halalas / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PurchaseReturnsCard({ purchase }: { purchase: PurchaseInvoice }) {
  const canViewCost = useHasPermission("inventory.view_cost");
  const returns = purchase.returns ?? [];
  if (!returns.length && !(canViewCost && (purchase.supplier_credit ?? 0) > 0)) return null;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-bold text-slate-900">مرتجعات المورد</h2><Link to={`/purchase-returns?purchase_invoice_id=${purchase.id}`} className="text-sm font-semibold text-indigo-700 hover:underline">عرض سجل المرتجعات</Link></div>
      {canViewCost && (purchase.supplier_credit ?? 0) > 0 && <p className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">رصيد لنا عند المورد: {formatSar(purchase.supplier_credit ?? 0)} ر.س</p>}
      {returns.length > 0 && <div className="space-y-2">{returns.map((item) => <Link key={item.id} to={`/purchase-returns/${item.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3 hover:bg-slate-50"><span className="inline-flex items-center gap-2 font-semibold text-slate-800"><RotateCcw className="h-4 w-4 text-amber-600" />{item.number} · {item.return_date}</span><span className="text-sm text-slate-600">{item.pieces_count} قطعة{canViewCost && item.total != null ? ` · ${formatSar(item.total)} ر.س` : ""}</span></Link>)}</div>}
    </section>
  );
}
