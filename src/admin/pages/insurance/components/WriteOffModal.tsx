import { X, Ban, Loader2, AlertCircle } from "lucide-react";
import { formatAmount } from "../helpers";

interface WriteOffModalProps {
  claimId: number;
  claimNumber: string;
  claimAmount: number; // بالهللة
  customerName: string;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export function WriteOffModal({
  claimNumber,
  claimAmount,
  customerName,
  error,
  onClose,
  onConfirm,
  isPending,
}: WriteOffModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">إعدام مستحق التأمين على العميل</h2>
            <p className="text-xs text-slate-400 mt-0.5">المطالبة: {claimNumber}</p>
          </div>
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* تحذير */}
          <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-right">
              <p className="text-sm font-semibold text-amber-800">تنبيه: إعدام مستحق التأمين</p>
              <p className="text-xs text-amber-600 mt-1">
                سيتم تحويل المبلغ غير القابل للتحصيل إلى ذمة العميل. أي مبلغ معتمد يظل قابلًا للتحصيل.
              </p>
            </div>
          </div>

          {/* بيانات المطالبة */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">العميل</span>
              <span className="font-semibold text-slate-800">{customerName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">مبلغ المطالبة</span>
              <span className="font-semibold text-slate-800">{formatAmount(claimAmount)}</span>
            </div>
          </div>

          {/* الإجراء */}
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3">
            <p className="text-xs font-semibold text-rose-700 mb-1">سيتم:</p>
            <ul className="text-xs text-rose-600 space-y-1 mr-4">
              <li>• تحويل {formatAmount(claimAmount)} إلى ذمة العميل</li>
              <li>• إعدام المبلغ غير القابل للتحصيل على العميل</li>
              <li>• تحديث رصيد العميل في الفاتورة</li>
            </ul>
          </div>

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
          >
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-500 transition disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Ban className="h-4 w-4" />
            )}
            {isPending ? "جارٍ الإعدام..." : "تأكيد الإعدام"}
          </button>
        </div>
      </div>
    </div>
  );
}
