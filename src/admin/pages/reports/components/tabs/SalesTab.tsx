import type { SalesReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function SalesTab({ data }: { data: SalesReportData }) {
  const { kpis, summary, by_category, top_products } = data;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">صافي المبيعات</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(kpis.net_sales)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">عدد الفواتير</p>
          <p className="text-2xl font-bold text-slate-900">{formatNumber(kpis.invoice_count)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">متوسط الفاتورة</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatAmount(kpis.avg_invoice)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">نظارات مُسلّمة</p>
          <p className="text-2xl font-bold text-slate-900">{formatNumber(kpis.glasses_delivered)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* By Category */}
        <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">المبيعات حسب الفئة</h3>
          </div>
          {by_category.length === 0 ? (
            <div className="p-6 text-center text-slate-500">لا توجد بيانات</div>
          ) : (
            <ul className="space-y-5 p-6">
              {by_category.map((cat) => (
                <li key={cat.category_id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-800">{cat.name}</span>
                    <span className="text-sm font-semibold text-slate-900">{formatAmount(cat.taxable)} ر.س</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${cat.share_pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-left text-xs tabular-nums text-slate-500">{cat.share_pct}%</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Top Products */}
        <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">أفضل المنتجات</h3>
            <p className="text-sm text-slate-500">مرتبة حسب قيمة المبيعات</p>
          </div>
          {top_products.length === 0 ? (
            <div className="p-6 text-center text-slate-500">لا توجد بيانات</div>
          ) : (
            <ol className="divide-y divide-slate-100">
              {top_products.map((product, i) => (
                <li key={product.product_id} className="flex items-center gap-4 px-6 py-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold tabular-nums text-slate-600">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">الكمية: {formatNumber(product.qty)}</p>
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-semibold text-slate-900">{formatAmount(product.sales)} ر.س</span>
                    <p className="text-xs tabular-nums text-emerald-600">هامش {product.margin_pct}%</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">ملخص المبيعات</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 p-6 md:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">الإجمالي</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{formatAmount(summary.gross)} ر.س</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">الخصم</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{formatAmount(summary.discount)} ر.س</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">الضريبة</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{formatAmount(summary.vat)} ر.س</p>
          </div>
          <div className="rounded-lg bg-indigo-50 p-4">
            <p className="text-xs text-indigo-700">الصافي</p>
            <p className="mt-1 text-lg font-semibold text-indigo-700">{formatAmount(summary.net)} ر.س</p>
          </div>
        </div>
      </div>
    </div>
  );
}