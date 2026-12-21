import type { ProductsReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function ProductsTab({ data }: { data: ProductsReportData }) {
  return (
    <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">أداء المنتجات</h3>
        <p className="text-sm text-slate-500">الكميات المباعة والمرتجعة والإيراد لكل منتج</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المنتج</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفئة</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المباع</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المرتجع</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الإيراد</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.products.map((product) => (
              <tr key={product.product_id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{product.name}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    {product.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(product.sold)}</td>
                <td className="px-6 py-4 text-sm text-right">
                  {product.returned > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                      {formatNumber(product.returned)}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-indigo-600 text-right">
                  {formatAmount(product.revenue)} ر.س
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}