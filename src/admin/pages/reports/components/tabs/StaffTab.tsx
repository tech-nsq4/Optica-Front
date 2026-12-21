import type { StaffReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function StaffTab({ data }: { data: StaffReportData }) {
  return (
    <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">أداء الموظفين</h3>
        <p className="text-sm text-slate-500">عدد الفواتير والمبيعات والمرتجعات لكل موظف</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الموظف</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفرع</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفواتير</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المبيعات</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المرتجعات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.staff.map((member) => (
              <tr key={member.cashier_id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                      {member.name?.trim().charAt(0)}
                    </span>
                    <span className="font-medium text-slate-900">{member.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-700">{member.branch}</td>
                <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(member.invoice_count)}</td>
                <td className="px-6 py-4 text-sm font-semibold text-slate-900 text-right">{formatAmount(member.sales_total)} ر.س</td>
                <td className="px-6 py-4 text-sm text-right">
                  {member.return_count > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                      {formatNumber(member.return_count)}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}