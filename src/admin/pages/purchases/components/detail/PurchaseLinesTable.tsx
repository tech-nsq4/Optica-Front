import { Package } from "lucide-react";
import type { PurchaseLine } from "@/admin/services/purchases.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

export function PurchaseLinesTable({ lines }: { lines: PurchaseLine[] }) {
  if (!lines.length) {
    return (
      <div
        className="rounded-2xl bg-white p-8 text-center"
        style={{ boxShadow: SHADOW }}
      >
        <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
        <p className="text-sm text-slate-500">لا توجد أصناف</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden"
      style={{ boxShadow: SHADOW }}
    >
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">الأصناف</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                المنتج
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                الكمية
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                سعر الوحدة
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                المجموع الفرعي
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                الضريبة
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600">
                الإجمالي
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr
                key={line.id}
                className="border-b border-slate-50 hover:bg-slate-50 transition"
              >
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-800">
                    {line.name}
                  </p>
                  <p className="text-xs text-slate-400 font-mono">{line.sku}</p>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm font-medium text-slate-700 tabular-nums">
                    {line.qty}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-700 tabular-nums" dir="ltr">
                    {formatAmount(line.unit_cost)} ر.س
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm font-semibold text-slate-800 tabular-nums" dir="ltr">
                    {formatAmount(line.subtotal)} ر.س
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600 tabular-nums" dir="ltr">
                    {formatAmount(line.vat)} ر.س
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm font-bold text-slate-800 tabular-nums" dir="ltr">
                    {formatAmount(line.total)} ر.س
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
