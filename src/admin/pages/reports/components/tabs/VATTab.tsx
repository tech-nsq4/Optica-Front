import type { VATReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function VATTab({ data }: { data: VATReportData }) {
  const { totals, summary } = data;

  return (
    <div className="space-y-5">
      {/* Main Totals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">ضريبة المخرجات</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(totals.net_vat)} <span className="text-sm">ر.س</span>
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">ضريبة المدخلات</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatAmount(totals.input.total)} <span className="text-sm">ر.س</span>
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 border border-emerald-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-emerald-700 mb-1">الضريبة المستحقة</p>
          <p className="text-2xl font-bold text-emerald-600">
            {formatAmount(totals.payable)} <span className="text-sm">ر.س</span>
          </p>
        </div>
      </div>

      {/* Summary Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">تفاصيل الإقرار الضريبي</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الرمز</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">البند</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المبلغ</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الضريبة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm text-slate-900 font-mono">{item.code}</td>
                  <td className="px-6 py-4 text-sm text-slate-900">{item.label}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{formatAmount(item.amount)} ر.س</td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900">{formatAmount(item.vat)} ر.س</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}