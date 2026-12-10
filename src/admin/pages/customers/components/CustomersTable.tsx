import { cn } from "@/shared/lib/utils";
import { Building2 } from "lucide-react";
import { SHADOW, type Customer } from "../customersData";
import { InsuranceBadge } from "./InsuranceBadge";
import { ExamDateCell }   from "./ExamDateCell";

interface Props {
  customers: Customer[];
  selected: Set<string>;
  onToggleAll: () => void;
  onToggle: (id: string) => void;
  onRowClick: (id: string) => void;
  total: number;
}

export function CustomersTable({ customers, selected, onToggleAll, onToggle, onRowClick, total }: Props) {
  const allSelected = customers.length > 0 && customers.every(c => selected.has(c.id));

  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      <table className="w-full text-right text-sm" dir="rtl">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="px-4 py-3 w-10">
              <div onClick={onToggleAll}
                className={cn(
                  "flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 transition mx-auto",
                  allSelected ? "border-indigo-600 bg-indigo-600" : "border-slate-300 hover:border-indigo-400"
                )}>
                {allSelected && <span className="text-white text-[10px] font-bold leading-none">✓</span>}
              </div>
            </th>
            {["العميل","الجوال","التأمين","آخر فحص","الفحص القادم","الفرع الأخير","إجمالي المشتريات"].map(h => (
              <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-400 text-right whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {customers.map(c => (
            <tr key={c.id} className="hover:bg-slate-50 transition cursor-pointer"
              onClick={() => onRowClick(c.id)}>
              <td className="px-4 py-3" onClick={e => { e.stopPropagation(); onToggle(c.id); }}>
                <div className={cn(
                  "flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 transition mx-auto",
                  selected.has(c.id) ? "border-indigo-600 bg-indigo-600" : "border-slate-300 hover:border-indigo-400"
                )}>
                  {selected.has(c.id) && <span className="text-white text-[10px] font-bold leading-none">✓</span>}
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    c.isB2B ? "bg-violet-100 text-violet-600" : "bg-indigo-100 text-indigo-600"
                  )}>
                    {c.isB2B ? <Building2 className="h-4 w-4" /> : c.initials}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    {c.isB2B && <span className="text-[10px] text-violet-500 font-semibold">منشأة</span>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-500 font-mono text-xs" dir="ltr">{c.phone}</td>
              <td className="px-4 py-3"><InsuranceBadge customer={c} /></td>
              <td className="px-4 py-3 text-xs text-slate-500">
                {c.lastExamDate ?? <span className="text-slate-300">—</span>}
              </td>
              <td className="px-4 py-3">
                <ExamDateCell date={c.nextExamDate} late={c.nextExamLate} />
              </td>
              <td className="px-4 py-3">
                <span className="text-xs text-slate-600">{c.branch}</span>
              </td>
              <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                {((c.totalPurchases ?? 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ر.س
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 && (
        <div className="flex h-32 items-center justify-center">
          <p className="text-sm text-slate-400">لا توجد نتائج</p>
        </div>
      )}
      <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100">
        <span className="text-xs text-slate-400">
          {customers.length} من {total} عميل
          {selected.size > 0 && ` · ${selected.size} محدد`}
        </span>
        <span className="text-xs text-slate-300">1 / 128 صفحة</span>
      </div>
    </div>
  );
}
