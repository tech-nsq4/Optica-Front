import { AlertCircle } from "lucide-react";
import type { CommissionsReportData } from "@/admin/services/reports.service";

// 100 هللة = 1 ر.س
function sar(halalas: number) {
  return (halalas / 100).toLocaleString("ar-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface Props {
  data: CommissionsReportData;
}

export function CommissionsTab({ data }: Props) {
  const { commissions, totals, uncommissioned_sales } = data;

  return (
    <div className="space-y-5">
      {/* تنبيه الفواتير القديمة */}
      {uncommissioned_sales.invoice_count > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          <span>
            يوجد{" "}
            <strong>{uncommissioned_sales.invoice_count}</strong>{" "}
            فاتورة بقيمة{" "}
            <strong>{sar(uncommissioned_sales.sales_net)} ر.س</strong>{" "}
            قبل تفعيل العمولات — بدون عمولة.
          </span>
        </div>
      )}

      {/* الجدول */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
                <th className="px-4 py-3 text-right">الموظف</th>
                <th className="px-4 py-3 text-right">الفرع</th>
                <th className="px-4 py-3 text-left">النسبة</th>
                <th className="px-4 py-3 text-left">الفواتير</th>
                <th className="px-4 py-3 text-left">المرتجعات</th>
                <th className="px-4 py-3 text-left">صافي المبيعات</th>
                <th className="px-4 py-3 text-left">عمولة المبيعات</th>
                <th className="px-4 py-3 text-left text-red-600">خصم المرتجعات</th>
                <th className="px-4 py-3 text-left font-bold text-indigo-700">صافي العمولة</th>
              </tr>
            </thead>
            <tbody>
              {commissions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                    لا توجد عمولات في هذه الفترة
                  </td>
                </tr>
              ) : (
                commissions.map((row) => (
                  <tr key={row.salesperson_id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                    <td className="px-4 py-3 text-slate-500">{row.branch ?? "—"}</td>
                    <td className="px-4 py-3 text-left" dir="ltr">{row.current_rate}%</td>
                    <td className="px-4 py-3 text-left" dir="ltr">{row.invoice_count}</td>
                    <td className="px-4 py-3 text-left" dir="ltr">{row.return_count}</td>
                    <td className="px-4 py-3 text-left" dir="ltr">{sar(row.net_sales)}</td>
                    <td className="px-4 py-3 text-left" dir="ltr">{sar(row.sales_commission)}</td>
                    <td className="px-4 py-3 text-left text-red-600" dir="ltr">
                      {row.returns_commission !== 0 ? `−${sar(Math.abs(row.returns_commission))}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-left font-bold text-indigo-700" dir="ltr">
                      {sar(row.commission)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* صف الإجماليات */}
            {commissions.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-800">
                  <td className="px-4 py-3" colSpan={3}>الإجمالي</td>
                  <td className="px-4 py-3 text-left" dir="ltr">{totals.invoice_count}</td>
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3 text-left" dir="ltr">{sar(totals.net_sales)}</td>
                  <td className="px-4 py-3 text-left" dir="ltr">{sar(totals.sales_commission)}</td>
                  <td className="px-4 py-3 text-left text-red-600" dir="ltr">
                    {totals.returns_commission !== 0 ? `−${sar(Math.abs(totals.returns_commission))}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-left font-bold text-indigo-700" dir="ltr">
                    {sar(totals.commission)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

