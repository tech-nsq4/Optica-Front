import type { OrdersReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

const STATUS_LABELS: Record<string, string> = {
  delivered: "مُسلّم",
  ready: "جاهز",
  qc: "فحص الجودة",
  lab: "في المعمل",
  pending: "قيد الانتظار",
};

function formatAmount(halalas: number): string {
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
}

export function OrdersTab({ data }: { data: OrdersReportData }) {
  return (
    <div className="space-y-6">
      {/* Summary by Stage */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Object.entries(data.by_stage).map(([stage, count]) => (
          <div key={stage} className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
            <p className="text-xs text-slate-500 mb-1">{STATUS_LABELS[stage] || stage}</p>
            <p className="text-2xl font-bold text-slate-900">{formatNumber(count || 0)}</p>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">الطلبات</h3>
          <p className="text-sm text-slate-500">جميع الطلبات مع حالاتها وتواريخ الاستحقاق</p>
        </div>
        {data.orders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500">لا توجد طلبات خلال هذه الفترة</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">رقم الطلب</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الحالة</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">العميل</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الموظف</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفرع</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الاستحقاق</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الإجمالي</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الرصيد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-indigo-600">{order.number}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          order.status === "delivered"
                            ? "bg-emerald-50 text-emerald-700"
                            : order.status === "ready"
                              ? "bg-blue-50 text-blue-700"
                              : order.status === "qc"
                                ? "bg-amber-50 text-amber-700"
                                : order.status === "lab"
                                  ? "bg-purple-50 text-purple-700"
                                  : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900">{order.customer || "—"}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{order.cashier}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{order.branch}</td>
                    <td className="px-6 py-4 text-sm text-slate-700">{formatDate(order.due_date)}</td>
                    <td className="px-6 py-4 text-sm text-slate-900 text-right font-semibold">
                      {formatAmount(order.total)} ر.س
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      {order.balance === 0 ? (
                        <span className="text-emerald-600 font-semibold">مدفوع</span>
                      ) : (
                        <span className="text-rose-600 font-semibold">{formatAmount(order.balance)} ر.س</span>
                      )}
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
