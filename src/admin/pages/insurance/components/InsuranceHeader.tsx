import { ShieldCheck, Send } from "lucide-react";
import { formatAmount } from "../helpers";

interface InsuranceHeaderProps {
  totalAmount: number;
  pendingSend: number;
  rejectedPct: number;
  totalClaims: number;
  onSubmitDrafts: () => void;
  isSubmittingDrafts: boolean;
}

export function InsuranceHeader({
  totalAmount,
  pendingSend,
  rejectedPct,
  totalClaims,
  onSubmitDrafts,
  isSubmittingDrafts,
}: InsuranceHeaderProps) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm leading-6 text-slate-500">
          حصة التأمين تُسجَّل عند البيع وتتحول تلقائياً لمطالبة. الإرسال لنفيس عبر
          مزوّد ربط معتمد.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {pendingSend > 0 && (
            <button 
              onClick={onSubmitDrafts}
              disabled={isSubmittingDrafts}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isSubmittingDrafts ? "جارٍ الإرسال..." : `إرسال ${pendingSend} مسودة`}
            </button>
          )}
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200">
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            تحقق من أهلية عميل
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 py-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-slate-50/80 px-4 py-4 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">
            مستحق من شركات التأمين
          </p>
          <p className="text-2xl font-bold leading-none tracking-tight text-slate-800">
            {formatAmount(totalAmount)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            ر.س {totalClaims} مطالبة
          </p>
        </div>
        <div className="rounded-xl bg-slate-50/80 px-4 py-4 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">بانتظار الإرسال</p>
          <p className="text-2xl font-bold leading-none tracking-tight text-slate-800">
            {pendingSend}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50/80 px-4 py-4 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">متوسط أيام السداد</p>
          <p className="text-2xl font-bold leading-none tracking-tight text-slate-800">23</p>
        </div>
        <div className="rounded-xl bg-rose-50/60 px-4 py-4 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">
            نسبة الرفض (90 يوماً)
          </p>
          <p className="text-2xl font-bold leading-none tracking-tight text-rose-600">
            {rejectedPct}%
          </p>
        </div>
      </div>
    </>
  );
}
