import type { AsOfReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number | null): string {
  if (halalas === null) return "—";
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function AsOfTab({ data }: { data: AsOfReportData }) {
  const totalValue = data.as_of.reduce((sum, item) => sum + item.cost_value, 0);
  const totalItems = data.as_of.reduce((sum, item) => sum + item.stock, 0);

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">قيمة المخزون الإجمالية</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(totalValue)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">إجمالي الكمية</p>
          <p className="text-2xl font-bold text-slate-900">{formatNumber(totalItems)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">تاريخ الجرد</p>
          <p className="text-2xl font-bold text-slate-900">
            {new Date(data.as_of_date).toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">جرد المخزون حسب المنتج</h3>
          <p className="text-sm text-slate-500">الكمية المتاحة والقيمة لكل منتج في تاريخ {data.as_of_date}</p>
        </div>
        {data.as_of.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500">لا توجد منتجات في المخزون</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المنتج</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">SKU</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفرع</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الكمية</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">تكلفة الوحدة</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">القيمة الإجمالية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.as_of.map((item) => (
                  <tr key={`${item.product_id}-${item.branch_id}`} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{item.sku}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{item.branch}</td>
                    <td className="px-6 py-4 text-sm text-right">
                      {item.stock === 0 ? (
                        <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                          نفد
                        </span>
                      ) : (
                        <span className="font-semibold text-slate-900">{formatNumber(item.stock)}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 text-right">
                      {formatAmount(item.unit_cost)} {item.unit_cost !== null ? "ر.س" : ""}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-indigo-600 text-right">
                      {formatAmount(item.cost_value)} ر.س
                    </td>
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
