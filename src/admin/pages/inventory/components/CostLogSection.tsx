import { RefreshCw } from "lucide-react";
import { SectionCard } from "./FormFields";

function CostLogRow({
  date,
  source,
  qty,
  unitCost,
  avg,
}: {
  date: string;
  source: string;
  qty: string;
  unitCost: string;
  avg: string;
}) {
  return (
    <tr className="border-b border-slate-50 last:border-0">
      <td className="px-4 py-2.5 text-xs text-slate-700 font-medium">{date}</td>
      <td className="px-4 py-2.5 text-xs text-slate-500">{source}</td>
      <td className="px-4 py-2.5 text-xs text-slate-700 text-center">{qty}</td>
      <td className="px-4 py-2.5 text-xs text-slate-700 text-center" dir="ltr">
        {unitCost}
      </td>
      <td className="px-4 py-2.5 text-xs font-bold text-slate-800 text-center" dir="ltr">
        {avg}
      </td>
    </tr>
  );
}

export function CostLogSection({
  cost,
  openingStock,
}: {
  cost: string;
  openingStock: Record<number, string>;
}) {
  return (
    <SectionCard
      label="سجل التكلفة"
      hint="كل تغيير على متوسط التكلفة ومصدره. أرباح الفواتير السابقة لا تتغير."
    >
      <div className="rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-4 py-2.5 text-xs font-semibold text-slate-400">
                التاريخ
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold text-slate-400">
                المصدر
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold text-slate-400 text-center">
                الكمية
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold text-slate-400 text-center">
                تكلفة الوحدة
              </th>
              <th className="px-4 py-2.5 text-xs font-semibold text-slate-400 text-center">
                المتوسط بعدها
              </th>
            </tr>
          </thead>
          <tbody>
            {cost ? (
              <CostLogRow
                date="الآن"
                source="رصيد افتتاحي"
                qty={
                  Object.values(openingStock)
                    .reduce((s, v) => s + (parseInt(v, 10) || 0), 0)
                    .toString() || "—"
                }
                unitCost={`${parseFloat(cost).toFixed(2)}`}
                avg={`${parseFloat(cost).toFixed(2)}`}
              />
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-300">
                  لا يوجد سجل بعد. ستظهر الحركات بعد الحفظ.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {cost && (
        <button
          type="button"
          className="mt-3 flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 transition cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          تصحيح التكلفة يدوياً
        </button>
      )}
    </SectionCard>
  );
}
