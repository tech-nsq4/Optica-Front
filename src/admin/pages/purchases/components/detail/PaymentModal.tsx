import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useAddPayment } from "@/admin/hooks/usePurchases";
import type { PaymentMethod } from "@/admin/services/purchases.service";
import {
  formatAmount,
  halalasToInput,
  parseMoneyToHalalas,
} from "../../helpers/format";
import { parseApiError } from "../../helpers/errors";

export function PaymentModal({
  purchaseId,
  balanceDue,
  onClose,
}: {
  purchaseId: number;
  balanceDue: number;
  onClose: () => void;
}) {
  const addPaymentMut = useAddPayment();

  // بدون فواصل آلاف: "1150.00" وليس "1,150.00"
  const [amount, setAmount] = useState(halalasToInput(balanceDue));
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isPending = addPaymentMut.isPending;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isPending]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    setError("");
    setFieldErrors({});

    const amountHalalas = parseMoneyToHalalas(amount);

    if (amountHalalas === null) {
      setError("المبلغ غير صحيح. استخدم أرقاماً فقط (حتى خانتين عشريتين).");
      return;
    }
    if (amountHalalas <= 0) {
      setError("المبلغ يجب أن يكون أكبر من صفر");
      return;
    }
    if (amountHalalas > balanceDue) {
      setError(`المبلغ أكبر من المتبقي (${formatAmount(balanceDue)} ر.س)`);
      return;
    }

    addPaymentMut.mutate(
      {
        id: purchaseId,
        payload: {
          amount: amountHalalas,
          method,
          reference: reference.trim() || null,
        },
      },
      {
        onSuccess: () => onClose(),
        onError: (err: unknown) => {
          const parsed = parseApiError(err, "حدث خطأ أثناء إضافة الدفعة");
          setError(parsed.message);
          if (parsed.fields) {
            setFieldErrors(parsed.fields);
          }
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="rounded-2xl bg-white p-6 w-full max-w-md mx-4" dir="rtl">
        <div className="flex items-center justify-between mb-5">
          <h2 id="payment-modal-title" className="text-lg font-bold text-slate-800">
            إضافة دفعة
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 transition disabled:opacity-50"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Amount */}
          <div>
            <label
              htmlFor="payment-amount"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              المبلغ (ر.س)
            </label>
            <input
              id="payment-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              dir="ltr"
              required
            />
            {fieldErrors.amount && (
              <p className="text-xs text-rose-500 mt-1">{fieldErrors.amount}</p>
            )}
            <p className="text-xs text-slate-400 mt-1">
              المتبقي: {formatAmount(balanceDue)} ر.س
            </p>
          </div>

          {/* Method */}
          <div>
            <label
              htmlFor="payment-method"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              طريقة الدفع
            </label>
            <select
              id="payment-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="cash">نقداً</option>
              <option value="transfer">تحويل بنكي</option>
            </select>
            {fieldErrors.method && (
              <p className="text-xs text-rose-500 mt-1">{fieldErrors.method}</p>
            )}
          </div>

          {/* Reference */}
          <div>
            <label
              htmlFor="payment-reference"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              المرجع (اختياري)
            </label>
            <input
              id="payment-reference"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="رقم التحويل أو المرجع"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {fieldErrors.reference && (
              <p className="text-xs text-rose-500 mt-1">{fieldErrors.reference}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "جاري الحفظ..." : "حفظ الدفعة"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
