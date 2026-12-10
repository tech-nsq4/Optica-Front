import type { InvoiceLine } from "@/admin/services/invoices.service";
import { formatAmount } from "../../helpers";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function InvoiceLinesTable({
  lines,
  currency,
}: {
  lines: InvoiceLine[];
  currency: string;
}) {
  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">بنود الفاتورة</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              {[
                "#",
                "الصنف",
                "الكمية",
                "سعر الوحدة",
                "الخصم",
                "الخاضع",
                "الضريبة %",
                "الضريبة",
                "الإجمالي",
              ].map((h, i) => (
                <th
                  key={i}
                  className="px-4 py-3 text-xs font-bold text-slate-500 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr
                key={line.id}
                className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition"
              >
                <td className="px-4 py-3.5 text-sm text-slate-400">{idx + 1}</td>
                <td className="px-4 py-3.5">
                  <p className="text-sm font-semibold text-slate-800">{line.name}</p>
                  <p className="text-[11px] text-slate-400">{line.sku}</p>
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-700">{line.qty}</td>
                <td className="px-4 py-3.5 text-sm text-slate-700 font-mono">
                  {formatAmount(line.unit_price, currency)}
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-500 font-mono">
                  {line.discount > 0 ? `−${formatAmount(line.discount, currency)}` : "—"}
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-700 font-mono">
                  {formatAmount(line.taxable, currency)}
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-500">{line.vat_rate}%</td>
                <td className="px-4 py-3.5 text-sm text-slate-500 font-mono">
                  {formatAmount(line.vat, currency)}
                </td>
                <td className="px-4 py-3.5 text-sm font-bold text-slate-800 font-mono">
                  {formatAmount(line.total, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
