import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { fmt, getArabicError } from "./helpers/utils";

interface Props {
  disabled: boolean;
  isPending: boolean;
  isError: boolean;
  error: any;
  onSubmit: () => void;
  /** المبلغ المطلوب من العميل (بالهللة) — بيظهر جوه الزرار */
  amount: number;
  missingInfo: boolean;
  b2bMissing: boolean;
  labOrderMissing: boolean;
  insuranceError: boolean;
  needsCustomerForInsurance: boolean;
  insuranceExpired: boolean;
  insuranceExceedsCap: boolean;
  /** رسالة مشكلة مرجع السداد (مدى/تحويل) أو null */
  referenceIssue: string | null;
}

export function SubmitSection({
  disabled, isPending, isError, error, onSubmit, amount, missingInfo, b2bMissing,
  labOrderMissing, insuranceError, needsCustomerForInsurance, insuranceExpired, insuranceExceedsCap,
  referenceIssue,
}: Props) {
  const hint = insuranceError
    ? needsCustomerForInsurance
      ? "يجب اختيار عميل مؤمَّن لاحتساب حصة التأمين"
      : insuranceExpired
      ? "وثيقة التأمين منتهية - لا يمكن احتساب حصة تأمين"
      : insuranceExceedsCap
      ? "حصة التأمين تتجاوز السقف المتبقي للوثيقة"
      : "بيانات التأمين غير صالحة"
    : labOrderMissing
    ? "أدخل العميل ورقم الفحص والمعمل وتاريخ التسليم"
    : missingInfo
    ? "أدخل العميل ورقم فحص النظر لطلبات العدسات"
    : b2bMissing
    ? "الفاتورة الضريبية تتطلب اختيار عميل"
    : referenceIssue
    ? referenceIssue
    : null;

  const errorData = error?.response?.data ?? error?.data ?? error?.body ?? error;
  const arabicErrors = isError ? getArabicError(errorData?.message ?? error?.message, errorData?.errors ?? error?.errors) : [];

  return (
    <div className="space-y-2 px-4 py-3">
      {arabicErrors.length > 0 && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-right text-xs text-red-600">
          {arabicErrors.map((err, i) => (
            <div key={i}>• {err}</div>
          ))}
        </div>
      )}

      {hint && (
        <p
          className={
            "flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold " +
            (insuranceError || referenceIssue ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700")
          }
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {hint}
        </p>
      )}

      <button
        disabled={disabled}
        onClick={onSubmit}
        className="flex h-12 w-full cursor-pointer items-center justify-between rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 text-white shadow-[0_12px_24px_-10px_rgba(79,70,229,.75)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
      >
        <span className="flex items-center gap-2 text-sm font-bold">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          تحصيل وإصدار الفاتورة
        </span>
        <span className="text-base font-extrabold">
          {fmt(amount)} <span className="text-[11px] font-medium opacity-80">ر.س</span>
        </span>
      </button>
    </div>
  );
}