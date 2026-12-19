import type { InsuranceReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

function approvalBadge(claimed: number, approved: number) {
  if (!claimed) return <span className="text-slate-400">—</span>;
  const pct = Math.round((approved / claimed) * 100);
  const bgColor = pct >= 80 ? "bg-emerald-50" : pct >= 50 ? "bg-amber-50" : "bg-rose-50";
  const textColor = pct >= 80 ? "text-emerald-700" : pct >= 50 ? "text-amber-700" : "text-rose-700";
  return (
    <span className={`inline-flex items-center rounded-full ${bgColor} px-2 py-1 text-xs font-medium ${textColor}`}>
      {formatNumber(pct)}%
    </span>
  );
}

export function InsuranceTab({ data }: { data: InsuranceReportData }) {
  return (
    <div className="space-y-6">
      {/* Insurers Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">شركات التأمين</h3>
          <p className="text-sm text-slate-500">المطالبات المقدّمة والمبالغ المعتمدة لكل شركة</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الشركة</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المطالبات</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المطالب به</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المعتمد</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">نسبة الاعتماد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.insurers.map((insurer) => (
                <tr key={insurer.insurer_id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{insurer.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(insurer.claims)}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 text-right">{formatAmount(insurer.claimed)} ر.س</td>
                  <td className="px-6 py-4 text-sm font-semibold text-emerald-600 text-right">
                    {formatAmount(insurer.approved)} ر.س
                  </td>
                  <td className="px-6 py-4 text-sm text-right">{approvalBadge(insurer.claimed, insurer.approved)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Statements Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">كشف حساب العملاء</h3>
          <p className="text-sm text-slate-500">حصة العميل وحصة شركة التأمين من كل مستند</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">العميل</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المستندات</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الإجمالي</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">حصة العميل</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">حصة التأمين</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.customer_statements.map((statement, idx) => (
                <tr key={statement.customer_id || idx} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{statement.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(statement.documents)}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 text-right">{formatAmount(statement.net_total)} ر.س</td>
                  <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatAmount(statement.customer_share)} ر.س</td>
                  <td className="px-6 py-4 text-sm font-semibold text-indigo-600 text-right">
                    {formatAmount(statement.insurer_share)} ر.س
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}