import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ReturnLine } from "@/admin/services/invoices.service";
import type { LineState } from "../../hooks/useInvoiceReturn";
import { QtyStepper } from "./QtyStepper";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface ReturnLinesTableProps {
  lines: ReturnLine[];
  currency: string;
  getLineState: (lineId: number, remaining: number) => LineState;
  setSelected: (lineId: number, remaining: number, val: boolean) => void;
  setQty: (lineId: number, remaining: number, val: number) => void;
  setLineRefundMethod: (lineId: number, remaining: number, val: string) => void;
}

function fmt(n: number, currency = "SAR") {
  const amount = (n ?? 0) / 100;
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} ${currency}`;
}

export function ReturnLinesTable({
  lines,
  currency,
  getLineState,
  setSelected,
  setQty,
  setLineRefundMethod,
}: ReturnLinesTableProps) {
  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-700">الأصناف المرتجعة</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              <th className="w-10 px-4 py-3" />
              <th className="px-4 py-3 text-xs font-bold text-slate-500">الصنف</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 text-center">
                مُباع
              </th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 text-center">
                أُرجع سابقاً
              </th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 text-center">
                يُرجع الآن
              </th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 text-left">
                قيمة الإرجاع
              </th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 text-left">
                حالة القطعة
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line: ReturnLine) => {
              const st = getLineState(line.invoice_line_id, line.remaining_qty);
              const mto = line.made_to_order;
              const notReturn = !line.returnable;
              const exhausted = line.remaining_qty === 0;
              const disabled = notReturn || exhausted;
              const lineValue = st.selected ? line.unit_total * st.qty : 0;

              return (
                <tr
                  key={line.invoice_line_id}
                  className={cn(
                    "border-b border-slate-50 last:border-0 transition-colors",
                    st.selected ? "bg-indigo-50/40" : "hover:bg-slate-50/50",
                    disabled ? "opacity-50" : ""
                  )}
                >
                  {/* Checkbox */}
                  <td className="px-4 py-4 text-center">
                    <input
                      type="checkbox"
                      checked={st.selected}
                      disabled={disabled}
                      onChange={e =>
                        setSelected(line.invoice_line_id, line.remaining_qty, e.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-300 accent-indigo-600 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </td>

                  {/* Product info */}
                  <td className="px-4 py-4">
                    <p className="text-sm font-semibold text-slate-800">{line.name}</p>
                    <p className="text-[11px] text-slate-400">{line.sku}</p>
                    {mto && (
                      <span className="mt-1 inline-flex rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-semibold text-orange-600">
                        مصنوع بالطلب
                      </span>
                    )}
                    {notReturn && !exhausted && (
                      <p className="mt-1 text-[11px] text-rose-500 font-medium">
                        غير قابل للإرجاع{mto ? ": أرجع لعيب مصنعي فقط" : ""}
                      </p>
                    )}
                    {exhausted && (
                      <p className="mt-1 text-[11px] text-slate-400">تم إرجاع الكمية كاملاً</p>
                    )}
                  </td>

                  {/* Sold */}
                  <td className="px-4 py-4 text-center">
                    <span className="text-sm text-slate-600 tabular-nums">{line.sold_qty}</span>
                  </td>

                  {/* Already returned */}
                  <td className="px-4 py-4 text-center">
                    <span
                      className={cn(
                        "text-sm tabular-nums",
                        line.returned_qty > 0
                          ? "font-semibold text-amber-600"
                          : "text-slate-400"
                      )}
                    >
                      {line.returned_qty}
                    </span>
                  </td>

                  {/* Qty stepper */}
                  <td className="px-4 py-4 text-center">
                    <QtyStepper
                      value={st.qty}
                      min={1}
                      max={line.remaining_qty}
                      onChange={v => setQty(line.invoice_line_id, line.remaining_qty, v)}
                      disabled={!st.selected || disabled}
                    />
                  </td>

                  {/* Line credit value */}
                  <td className="px-4 py-4 text-left">
                    <span
                      dir="ltr"
                      className={cn(
                        "text-sm font-mono tabular-nums",
                        st.selected && lineValue > 0
                          ? "font-bold text-slate-800"
                          : "text-slate-300"
                      )}
                    >
                      {fmt(lineValue, currency)}
                    </span>
                  </td>

                  {/* Disposition dropdown */}
                  <td className="px-4 py-4 text-left">
                    {st.selected && !disabled ? (
                      <div className="relative">
                        <select
                          value={st.refundMethod}
                          onChange={e =>
                            setLineRefundMethod(
                              line.invoice_line_id,
                              line.remaining_qty,
                              e.target.value
                            )
                          }
                          className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-6 text-xs text-slate-600 outline-none cursor-pointer hover:bg-slate-50 transition"
                        >
                          <option value="stock">سليمة · تعود للمخزون</option>
                          <option value="discard">تالفة · تُهمَل</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      </div>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
