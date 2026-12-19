import type { PaymentsReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

const METHOD_LABELS: Record<string, string> = {
  cash: "نقدي",
  card: "بطاقة",
  insurance: "تأمين",
  tabby: "Tabby",
  tamara: "Tamara",
};

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function PaymentsTab({ data }: { data: PaymentsReportData }) {
  const totals = data.payments.reduce(
    (acc, p) => ({
      received: acc.received + p.received,
      refunded: acc.refunded + p.refunded,
      net: acc.net + p.net,
    }),
    { received: 0, refunded: 0, net: 0 },
  );

  return (
    <div className="space-y-6">
      {/* Totals KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">إجمالي المستلم</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatAmount(totals.received)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-rose-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-rose-700 mb-1">إجمالي المسترد</p>
          <p className="text-2xl font-bold text-rose-600">
            {formatAmount(totals.refunded)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-indigo-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-indigo-700 mb-1">الصافي</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(totals.net)} <span className="text-sm">ر.س</span>
          </p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">طرق الدفع</h3>
          <p className="text-sm text-slate-500">توزيع المقبوضات والمرتجعات حسب طريقة الدفع</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الطريقة</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفواتير</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المستلم</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المسترد</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الصافي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.payments.map((payment) => (
                <tr key={payment.method} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {METHOD_LABELS[payment.method] || payment.method}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 text-right">{formatNumber(payment.invoices)}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 text-right">{formatAmount(payment.received)} ر.س</td>
                  <td className="px-6 py-4 text-sm text-right">
                    {payment.refunded > 0 ? (
                      <span className="text-rose-600">{formatAmount(payment.refunded)} ر.س</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-indigo-600 text-right">
                    {formatAmount(payment.net)} ر.س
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