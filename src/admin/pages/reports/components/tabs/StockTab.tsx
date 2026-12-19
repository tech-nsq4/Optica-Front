import type { StockReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function StockTab({ data }: { data: StockReportData }) {
  const { kpis, low_stock } = data;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">قيمة المخزون</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(kpis.valuation_cost)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">أصناف نشطة</p>
          <p className="text-2xl font-bold text-slate-900">{formatNumber(kpis.active_skus)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-amber-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-amber-700 mb-1">تحت حد الطلب</p>
          <p className="text-2xl font-bold text-amber-600">{formatNumber(kpis.low_stock_count)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-rose-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-rose-700 mb-1">مخزون راكد</p>
          <p className="text-2xl font-bold text-rose-600">{formatNumber(kpis.dead_stock_count)}</p>
        </div>
      </div>

      {/* Low Stock Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">منتجات تحت حد الطلب</h3>
          <p className="text-sm text-slate-500">أصناف تحتاج إلى إعادة طلب</p>
        </div>
        {low_stock.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-lg font-medium text-slate-900 mb-1">المخزون في وضع جيد</p>
            <p className="text-sm text-slate-500">لا توجد منتجات تحت حد الطلب حاليًا.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المنتج</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">SKU</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الكمية الحالية</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">حد الطلب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {low_stock.map((item) => (
                  <tr key={item.product_id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{item.sku}</td>
                    <td className="px-6 py-4 text-sm text-right">
                      {item.qty <= 0 ? (
                        <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                          نفد
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                          {formatNumber(item.qty)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(item.min_stock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}