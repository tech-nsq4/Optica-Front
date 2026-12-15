import { CheckCircle2, Loader2 } from "lucide-react";
import { getArabicError } from "./helpers/utils";

interface Props {
  disabled: boolean;
  isPending: boolean;
  isError: boolean;
  error: any;
  onSubmit: () => void;
  missingInfo: boolean;
  b2bMissing: boolean;
  labOrderMissing: boolean;
  insuranceError: boolean;
  needsCustomerForInsurance: boolean;
  insuranceExpired: boolean;
  insuranceExceedsCap: boolean;
}

export function SubmitSection({
  disabled,
  isPending,
  isError,
  error,
  onSubmit,
  missingInfo,
  b2bMissing,
  labOrderMissing,
  insuranceError,
  needsCustomerForInsurance,
  insuranceExpired,
  insuranceExceedsCap,
}: Props) {
  return (
    <div className="px-4 pb-4">
      {isError && (
        <div className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-right text-xs text-red-600">
          {(() => {
            const errorData = error?.response?.data ?? error?.data ?? error?.body ?? error;
            const errors = errorData?.errors ?? error?.errors;
            const message = errorData?.message ?? error?.message;
            const arabicErrors = getArabicError(message, errors);
            return (
              <div className="space-y-1">
                {arabicErrors.map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
              </div>
            );
          })()}
        </div>
      )}
      
      <button
        disabled={disabled}
        onClick={onSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
        تحصيل وإصدار الفاتورة
      </button>
      
      {insuranceError && (
        <p className="mt-2 text-center text-[11px] text-rose-600">
          {needsCustomerForInsurance
            ? "يجب اختيار عميل مؤمَّن لاحتساب حصة التأمين"
            : insuranceExpired
            ? "وثيقة التأمين منتهية - لا يمكن احتساب حصة تأمين"
            : insuranceExceedsCap
            ? "حصة التأمين تتجاوز السقف المتبقي للوثيقة"
            : "بيانات التأمين غير صالحة"}
        </p>
      )}
      
      {!insuranceError && (missingInfo || b2bMissing) && (
        <p className="mt-2 text-center text-[11px] text-amber-600">
          {labOrderMissing
            ? "لطلبات العدسات الطبية: أدخل العميل، رقم فحص النظر، المعمل، تاريخ التسليم، ونسبة العربون"
            : missingInfo
            ? "أدخل العميل ورقم فحص النظر لطلبات العدسات"
            : "الفاتورة الضريبية تتطلب اختيار عميل"}
        </p>
      )}
      
      <p className="mt-2 text-center text-[10px] text-slate-400">
        تُخصم الكميات من مخزون الفرع عند إتمام البيع.
      </p>
    </div>
  );
}
