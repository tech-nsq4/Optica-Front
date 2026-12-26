import { useState } from "react";
import { X, CheckCircle2, Loader2 } from "lucide-react";
import { formatAmount } from "../helpers";
import { halalasToRiyals, riyalsToHalalas } from "@/admin/services/insurance";

interface RecordPaymentModalProps {
  claimNumber: string;
  claimAmount: number; // المبلغ المستحق بالهللة (المعتمد أو الأصلي)
  error?: string | null; // خطأ جاي من الـ API
  onClose: () => void;
  onSubmit: (payload: { amount: number; reference?: string; paid_at: string }) => void;
  isPending: boolean;
}

// تاريخ اليوم بتوقيت الجدار (Riyadh) كـ YYYY-MM-DD عشان الوثيقة تتقارن صح
function todayLocal(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

export function RecordPaymentModal({
  claimNumber,
  claimAmount,
  error,
  onClose,
  onSubmit,
  isPending,
}: RecordPaymentModalProps) {
  const today = todayLocal();
  const [amountStr, setAmountStr] = useState(halalasToRiyals(claimAmount).toFixed(2));
  const [reference, setReference] = useState("");
  const [paidAt, setPaidAt] = useState(today);
  const [localError, setLocalError] = useState<string | null>(null);

  function handleSubmit() {
    const amount = riyalsToHalalas(parseFloat(amountStr) || 0);

    if (amount <= 0) {
      setLocalError("يجب إدخال مبلغ صحيح");
      return;
    }
    if (amount > claimAmount) {
      setLocalError("المبلغ يتجاوز المبلغ المستحق");
      return;
    }
    if (!paidAt) {
      setLocalError("يجب اختيار تاريخ السداد");
      return;
    }

    setLocalError(null);
    onSubmit({
      amount,
      reference: reference.trim() || undefined,
      paid_at: paidAt,
    });
  }

  const shownError = localError ?? error ?? null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">تسجيل سداد من التأمين</h2>
            <p className="text-xs text-slate-400 mt-0.5">المطالبة: {claimNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* المبلغ المستحق */}
          <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-4 py-3">
            <p className="text-xs text-indigo-600 font-semibold mb-1">المبلغ المستحق من الشركة</p>
            <p className="text-2xl font-bold text-indigo-700">{formatAmount(claimAmount)}</p>
          </div>

          {/* المبلغ المدفوع */}
          <div>
            <label
              htmlFor="pay-amount"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              المبلغ المدفوع (ر.س) <span className="text-red-500">*</span>
            </label>
            <input
              id="pay-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              max={halalasToRiyals(claimAmount)}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              disabled={isPending}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition disabled:opacity-50"
              dir="ltr"
            />
            <p className="text-xs text-slate-400 mt-1">
              الحد الأقصى: {halalasToRiyals(claimAmount).toFixed(2)} ر.س
            </p>
          </div>

          {/* رقم المرجع */}
          <div>
            <label
              htmlFor="pay-ref"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              رقم المرجع / الحوالة (اختياري)
            </label>
            <input
              id="pay-ref"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              disabled={isPending}
              placeholder="BUPA-PAY-12345"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition disabled:opacity-50"
              dir="ltr"
            />
          </div>

          {/* تاريخ السداد */}
          <div>
            <label
              htmlFor="pay-date"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              تاريخ السداد <span className="text-red-500">*</span>
            </label>
            <input
              id="pay-date"
              type="date"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              disabled={isPending}
              max={today}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition disabled:opacity-50"
            />
          </div>

          {shownError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {shownError}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 transition disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {isPending ? "جارٍ الحفظ..." : "تسجيل السداد"}
          </button>
        </div>
      </div>
    </div>
  );
}