import type { BranchesReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function BranchesTab({ data }: { data: BranchesReportData }) {
  const maxNet = Math.max(1, ...data.branches.map((b) => b.net));

  return (
    <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">أداء الفروع</h3>
        <p className="text-sm text-slate-500">مقارنة المبيعات والضريبة والصافي بين الفروع</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفرع</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفواتير</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المبيعات</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الضريبة</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الصافي</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.branches.map((branch) => (
              <tr key={branch.branch_id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{branch.name}</td>
                <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(branch.invoices)}</td>
                <td className="px-6 py-4 text-sm text-slate-900 text-right">{formatAmount(branch.sales)} ر.س</td>
                <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatAmount(branch.tax)} ر.س</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col items-stretch gap-1.5">
                    <span className="text-sm font-semibold text-indigo-600 text-right">{formatAmount(branch.net)} ر.س</span>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${(branch.net / maxNet) * 100}%` }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}