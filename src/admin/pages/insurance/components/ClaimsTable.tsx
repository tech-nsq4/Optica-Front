import { ShieldCheck } from "lucide-react";
import type { Claim } from "../types";
import { ClaimRow } from "./ClaimRow";
import { formatAmount } from "../helpers";

interface ClaimsTableProps {
  claims: Claim[];
}

export function ClaimsTable({ claims }: ClaimsTableProps) {
  if (claims.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
        <ShieldCheck className="h-10 w-10 opacity-20" />
        <p className="text-sm">لا توجد مطالبات مطابقة.</p>
      </div>
    );
  }

  return (
    <>
      <table className="w-full text-right text-sm" dir="rtl">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            {[
              "المطالبة",
              "العميل",
              "الشركة",
              "الفاتورة",
              "النوع",
              "المبلغ",
              "الحالة",
              "آخر تحديث",
              "",
            ].map(h => (
              <th
                key={h}
                className="px-4 py-3 text-xs font-semibold text-slate-400 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {claims.map(c => (
            <ClaimRow key={c.id} claim={c} claimApiId={(c as any).apiId} />
          ))}
        </tbody>
      </table>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
        <p className="text-xs text-slate-400">{claims.length} مطالبة</p>
        <p className="text-xs text-slate-400">
          إجمالي المبالغ المعروضة:
          <span className="font-bold text-slate-700 mr-1" dir="ltr">
            {formatAmount(claims.reduce((a, c) => a + c.amount, 0))} ر.س
          </span>
        </p>
      </div>
    </>
  );
}
