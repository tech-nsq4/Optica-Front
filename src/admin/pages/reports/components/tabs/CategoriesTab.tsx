import type { CategoriesReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function CategoriesTab({ data }: { data: CategoriesReportData }) {
  return (
    <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">المبيعات حسب الفئة</h3>
        <p className="text-sm text-slate-500">حصة كل فئة من إجمالي المبيعات الخاضعة للضريبة</p>
      </div>
      {data.categories.length === 0 ? (
        <div className="p-6 text-center text-slate-500">لا توجد بيانات</div>
      ) : (
        <ul className="space-y-5 p-6">
          {data.categories.map((cat) => (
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
  );
}