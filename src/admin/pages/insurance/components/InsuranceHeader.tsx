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
      {/* Title row */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">التأمين</h1>
          <p className="text-sm text-slate-400 mt-1">
            حصة التأمين تُسجَّل عند البيع وتتحول تلقائياً لمطالبة. الإرسال لنفيس عبر
            مزوّد ربط معتمد.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {pendingSend > 0 && (
            <button 
              onClick={onSubmitDrafts}
              disabled={isSubmittingDrafts}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
              {isSubmittingDrafts ? "جارٍ الإرسال..." : `إرسال ${pendingSend} مسودة`}
            </button>
          )}
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            تحقق من أهلية عميل
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex border-t border-slate-100 divide-x divide-x-reverse divide-slate-100">
        <div className="flex-1 px-6 py-5 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">
            مستحق من شركات التأمين
          </p>
          <p className="text-3xl font-extrabold text-slate-800 leading-none">
            {formatAmount(totalAmount)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            ر.س {totalClaims} مطالبة
          </p>
        </div>
        <div className="flex-1 px-6 py-5 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">بانتظار الإرسال</p>
          <p className="text-3xl font-extrabold text-slate-800 leading-none">
            {pendingSend}
          </p>
        </div>
        <div className="flex-1 px-6 py-5 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">متوسط أيام السداد</p>
          <p className="text-3xl font-extrabold text-slate-800 leading-none">23</p>
        </div>
        <div className="flex-1 px-6 py-5 text-right">
          <p className="text-xs font-medium text-slate-400 mb-1">
            نسبة الرفض (90 يوماً)
          </p>
          <p className="text-3xl font-extrabold text-red-500 leading-none">
            {rejectedPct}%
          </p>
        </div>
      </div>
    </>
  );
}
