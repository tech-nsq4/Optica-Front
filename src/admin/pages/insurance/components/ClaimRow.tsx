import { Send, Ban, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Claim } from "../types";
import { STATUS_CONFIG } from "../types";
import { formatAmount } from "../helpers";

interface ClaimRowProps {
  claim: Claim;
}

export function ClaimRow({ claim: c }: ClaimRowProps) {
  const sc = STATUS_CONFIG[c.status];

  return (
    <tr className="hover:bg-slate-50 transition">
      {/* المطالبة */}
      <td className="px-4 py-3">
        <span className="font-mono text-xs font-bold text-slate-700">{c.id}</span>
      </td>

      {/* العميل */}
      <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
        {c.customer}
      </td>

      {/* الشركة */}
      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{c.company}</td>

      {/* الفاتورة */}
      <td className="px-4 py-3">
        <span className="font-mono text-xs text-slate-500" dir="ltr">
          {c.invoice}
        </span>
      </td>

      {/* النوع */}
      <td className="px-4 py-3">
        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
          {c.type}
        </span>
      </td>

      {/* المبلغ */}
      <td className="px-4 py-3 whitespace-nowrap" dir="ltr">
        <span className="font-semibold text-slate-800">{formatAmount(c.amount)}</span>
      </td>

      {/* الحالة */}
      <td className="px-4 py-3">
        <div>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1",
              sc.color
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", sc.dot)} />
            {c.status}
          </span>
          {c.rejectionReason && (
            <p className="text-[10px] text-red-400 mt-0.5">{c.rejectionReason}</p>
          )}
          {c.reference && (
            <p className="text-[10px] text-slate-400 mt-0.5 font-mono" dir="ltr">
              {c.reference}
            </p>
          )}
        </div>
      </td>

      {/* آخر تحديث */}
      <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
        {c.updatedAt}
      </td>

      {/* Action */}
      <td className="px-4 py-3">
        {c.status === "مسودة" && (
          <button className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition cursor-pointer">
            <Send className="h-3 w-3" />
            إرسال
          </button>
        )}
        {c.status === "موافق عليها" && (
          <button className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer">
            <CheckCircle2 className="h-3 w-3" />
            تسجيل السداد
          </button>
        )}
        {c.status === "مرفوضة" && (
          <button className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            <Ban className="h-3 w-3" />
            تحويل على العميل
          </button>
        )}
        {c.status === "مُرسَلة" && (
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3 w-3" />
            بانتظار الرد
          </span>
        )}
      </td>
    </tr>
  );
}
