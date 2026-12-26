import { ShoppingCart, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { timeZoneForApiValue } from "@/shared/utils/date";
import type { FollowUp } from "@/admin/services/followups.service";

interface Props {
  followUp: FollowUp;
  onStartSale: (id: number) => void;
  onClose: (id: number) => void;
  isStartingLoading: boolean;
}

export function FollowUpTableRow({ followUp, onStartSale, onClose, isStartingLoading }: Props) {
  return (
    <tr className="hover:bg-slate-50/50 transition border-b border-slate-100 last:border-b-0">
      {/* العميل */}
      <td className="px-4 py-3 border-l border-slate-100">
        <p className="font-semibold text-sm text-slate-800 whitespace-nowrap">
          {followUp.customer.name}
        </p>
        <p className="text-[10px] text-slate-400 font-mono mt-0.5" dir="ltr">
          {followUp.customer.phone}
        </p>
      </td>

      {/* الفحص */}
      <td className="px-4 py-3 border-l border-slate-100">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-slate-700">
            {followUp.prescription.type_label} · #{followUp.prescription.id}
          </p>
          <div className="text-[11px] font-mono text-slate-500 leading-tight">
            <span className="inline-block min-w-[80px]">
              OD: {followUp.prescription.od_summary}
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 leading-tight">
            <span className="inline-block min-w-[80px]">
              OS: {followUp.prescription.os_summary}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            الأخصائي: {followUp.prescription.examiner.name}
          </p>
        </div>
      </td>

      {/* الفرع */}
      <td className="px-4 py-3 border-l border-slate-100">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
          {followUp.branch.name}
        </span>
      </td>

      {/* التاريخ */}
      <td className="px-4 py-3 whitespace-nowrap border-l border-slate-100">
        <p className="text-xs font-semibold text-slate-700">
          {new Date(followUp.created_at).toLocaleDateString("ar-SA", {
            year: "numeric",
            month: "short",
            day: "numeric",
            timeZone: timeZoneForApiValue(followUp.created_at),
          })}
        </p>
        <p className="text-[10px] text-slate-400 mt-0.5">
          {new Date(followUp.created_at).toLocaleTimeString("ar-SA", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Riyadh",
          })}
        </p>
      </td>

      {/* الحالة */}
      <td className="px-4 py-3 border-l border-slate-100">
        <div className="flex flex-col gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold w-fit",
              followUp.status === "open"
                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                : "bg-slate-100 text-slate-600 border border-slate-200"
            )}
          >
            <span
              className={cn(
                "h-1 w-1 rounded-full",
                followUp.status === "open" ? "bg-indigo-500" : "bg-slate-400"
              )}
            />
            {followUp.status_label}
          </span>
          {followUp.has_hold && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 text-[9px] font-semibold w-fit">
              سلة معلقة
            </span>
          )}
        </div>
      </td>

      {/* الإجراءات */}
      <td className="px-4 py-3">
        {followUp.status === "open" && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartSale(followUp.id);
              }}
              disabled={isStartingLoading}
              className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700 shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="h-3 w-3" />
              {followUp.has_hold ? "استكمال" : "بدء البيع"}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose(followUp.id);
              }}
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200 transition-all"
            >
              <X className="h-3 w-3" />
              إغلاق
            </button>
          </div>
        )}
        {followUp.status === "closed" && (
          <div className="text-[10px] text-slate-500">
            <p>أغلقت: {followUp.closed_by?.name}</p>
            {followUp.reason_label && (
              <p className="text-[9px] text-slate-400 mt-0.5">
                {followUp.reason_label}
              </p>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}
