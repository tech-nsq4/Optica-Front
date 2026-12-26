import { Ban } from "lucide-react";
import type { ProviderSettlement } from "@/admin/services/treasury.service";
import { timeZoneForApiValue } from "@/shared/utils/date";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number | undefined | null): string {
  if (halalas === undefined || halalas === null || isNaN(halalas)) {
    return "0.00";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  }).format(new Date(dateStr));
}

export function TreasurySettlementsTable({
  settlements,
}: {
  settlements: ProviderSettlement[];
  canManage: boolean;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-3">تسويات المزودين</h2>
      <div
        className="rounded-2xl bg-white overflow-hidden border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-200">
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  التاريخ
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  المزود
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  الإجمالي
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  العمولة
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  الصافي
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  الحالة
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {settlements.map((settlement) => (
                <tr
                  key={settlement.id}
                  className={`hover:bg-slate-50/50 transition-colors ${
                    settlement.voided_at ? "opacity-60" : ""
                  }`}
                >
                  <td className="px-5 py-4 text-sm text-slate-700 whitespace-nowrap">
                    {formatDate(settlement.settle_date)}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center rounded-lg bg-purple-50 border border-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
                      {settlement.provider}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                    {formatAmount(settlement.gross)}
                    <span className="text-slate-500 mr-1">ر.س</span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600 tabular-nums whitespace-nowrap">
                    {formatAmount(settlement.fee + settlement.fee_tax)}
                    <span className="text-slate-500 mr-1">ر.س</span>
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-emerald-600 tabular-nums whitespace-nowrap">
                    {formatAmount(settlement.net)}
                    <span className="text-slate-500 mr-1">ر.س</span>
                  </td>
                  <td className="px-5 py-4">
                    {settlement.voided_at ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
                        <Ban className="h-3.5 w-3.5" />
                        ملغي
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        مفعّل
                      </span>
                    )}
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
