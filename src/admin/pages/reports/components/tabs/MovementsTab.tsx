import type { MovementsReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

const TYPE_LABELS: Record<string, string> = {
  sale: "بيع",
  opening: "افتتاحي",
  purchase: "شراء",
  adjustment: "تسوية",
  return: "مرتجع",
};

function formatAmount(halalas: number | null): string {
  if (halalas === null) return "—";
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
}

function formatTime(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
}

export function MovementsTab({ data }: { data: MovementsReportData }) {
  return (
    <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">حركات المخزون</h3>
        <p className="text-sm text-slate-500">سجل جميع حركات المنتجات (بيع، شراء، تسوية)</p>
      </div>
      {data.movements.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-slate-500">لا توجد حركات خلال هذه الفترة</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">التاريخ</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">النوع</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">المنتج</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">SKU</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الفرع</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">الكمية</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700">التكلفة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.movements.map((movement) => (
                <tr key={movement.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div className="flex flex-col">
                      <span>{formatDate(movement.created_at)}</span>
                      <span className="text-xs text-slate-400">{formatTime(movement.created_at)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        movement.type === "sale"
                          ? "bg-indigo-50 text-indigo-700"
                          : movement.type === "opening"
                            ? "bg-emerald-50 text-emerald-700"
                            : movement.type === "purchase"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {TYPE_LABELS[movement.type] || movement.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{movement.product}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">{movement.sku}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{movement.branch}</td>
                  <td className="px-6 py-4 text-sm text-right">
                    <span
                      className={`font-semibold ${movement.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}
                    >
                      {movement.delta > 0 ? "+" : ""}
                      {formatNumber(movement.delta)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700 text-right">
                    {formatAmount(movement.unit_cost)} {movement.unit_cost !== null ? "ر.س" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
