import { AlertTriangle, ChevronDown, Info } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { REFUND_METHODS } from "../../hooks/useInvoiceReturn";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface ReturnSummaryProps {
  currency: string;
  creditTaxable: number;
  creditVat: number;
  creditTotal: number;
  insuranceShare: number;
  insuranceCredit: number;
  customerCredit: number;
  afterBalance: number;
  needsApproval: boolean;
  hasSelection: boolean;
  canSubmit: boolean;
  paidByCustomer: number;
  alreadyRefunded: number;
  requiresApproval: number;
  refundMethod: string;
  setRefundMethod: (val: string) => void;
  reason: string;
  orderNumber?: number;
  onSubmit: () => void;
}

function fmt(n: number, currency = "SAR") {
  const amount = (n ?? 0) / 100;
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} ${currency}`;
}

export function ReturnSummary({
  currency,
  creditTaxable,
  creditVat,
  creditTotal,
  insuranceShare,
  insuranceCredit,
  customerCredit,
  afterBalance,
  needsApproval,
  hasSelection,
  canSubmit,
  paidByCustomer,
  alreadyRefunded,
  requiresApproval,
  refundMethod,
  setRefundMethod,
  reason,
  orderNumber,
  onSubmit,
}: ReturnSummaryProps) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h2 className="text-sm font-bold text-slate-700 mb-4 text-right">
        ملخص الإشعار الدائن
      </h2>

      <div className="space-y-2.5 text-right">
        {/* Taxable */}
        <div className="flex items-center justify-between">
          <span dir="ltr" className="text-sm text-slate-600 tabular-nums font-mono">
            {fmt(creditTaxable, currency)}
          </span>
          <span className="text-xs text-slate-400">الخاضع للضريبة</span>
        </div>

        {/* VAT */}
        <div className="flex items-center justify-between">
          <span dir="ltr" className="text-sm text-slate-600 tabular-nums font-mono">
            {fmt(creditVat, currency)}
          </span>
          <span className="text-xs text-slate-400">الضريبة 15%</span>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 pt-2.5">
          <div className="flex items-center justify-between">
            <span dir="ltr" className="text-xl font-extrabold text-slate-800 tabular-nums font-mono">
              {fmt(creditTotal, currency)}
            </span>
            <span className="text-sm font-bold text-slate-600">قيمة الإشعار</span>
          </div>
        </div>
      </div>

      {/* Insurance warning */}
      {insuranceShare > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
          <div className="flex gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed text-right">
              الفاتورة عليها حصة تأمين
              <span dir="ltr" className="font-bold mx-1">
                {fmt(insuranceShare, currency)}
              </span>
              رس. يُخصم التأمين من المسترد للعميل، وتُفعَّل المطالبة
              {orderNumber ? ` CLM-${orderNumber}` : ""}.
            </p>
          </div>
        </div>
      )}

      {/* Breakdown */}
      {creditTotal > 0 && (
        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4">
          {insuranceCredit > 0 && (
            <div className="flex items-center justify-between">
              <span dir="ltr" className="text-sm text-slate-500 tabular-nums font-mono">
                {fmt(insuranceCredit, currency)} −
              </span>
              <span className="text-xs text-slate-400">
                نصيب التأمين من المرتجع (بالتناسب)
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span dir="ltr" className="text-sm text-slate-700 tabular-nums font-mono font-semibold">
              {fmt(customerCredit, currency)}
            </span>
            <span className="text-xs text-slate-400">نصيب العميل من المرتجع</span>
          </div>
          <div className="flex items-center justify-between">
            <span
              dir="ltr"
              className={cn(
                "text-sm tabular-nums font-mono font-semibold",
                afterBalance < 0 ? "text-amber-600" : "text-slate-500"
              )}
            >
              {fmt(Math.abs(afterBalance), currency)}
              {afterBalance < 0 ? " −" : ""}
            </span>
            <span className="text-xs text-slate-400">
              {afterBalance < 0
                ? "لا يتجاوز ما دفعه العميل فعلاً"
                : "المتبقي على العميل (لم يدفعه بعد)"}
            </span>
          </div>

          {/* Net refund highlight */}
          <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between">
            <span dir="ltr" className="text-base font-extrabold text-emerald-700 tabular-nums font-mono">
              {fmt(Math.min(customerCredit, paidByCustomer - alreadyRefunded), currency)}
            </span>
            <span className="text-sm font-bold text-emerald-700">
              يُسترد للعميل نقداً
            </span>
          </div>
        </div>
      )}

      {/* Refund method */}
      {creditTotal > 0 && (
        <div className="mt-4">
          <label className="block text-xs font-bold text-slate-500 mb-1.5 text-right">
            طريقة الاسترداد
          </label>
          <div className="relative">
            <select
              value={refundMethod}
              onChange={e => setRefundMethod(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-7 text-sm text-slate-700 outline-none cursor-pointer hover:bg-white transition text-right"
            >
              {REFUND_METHODS.map(m => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>

          {/* Refund note */}
          {refundMethod === REFUND_METHODS[0] && paidByCustomer > customerCredit && (
            <div className="mt-3 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed text-right">
                المسترد لا يتجاوز ما دفعه العميل فعلاً (
                <span dir="ltr" className="font-bold">
                  {fmt(customerCredit, currency)}
                </span>
                ). الفرق يُخصم من المتبقي على طلبه.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Approval warning */}
      {needsApproval && (
        <div className="mt-4 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5">
          <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-600 leading-relaxed text-right">
            يحتاج موافقة المدير لتجاوز
            <span dir="ltr" className="font-bold mx-1">
              {fmt(requiresApproval, currency)}
            </span>
            رس.
          </p>
        </div>
      )}

      {/* Submit button */}
      <button
        disabled={!canSubmit}
        onClick={onSubmit}
        className={cn(
          "mt-5 w-full rounded-xl py-3 text-sm font-bold transition active:scale-[.98]",
          canSubmit
            ? "bg-teal-700 text-white hover:bg-teal-600 cursor-pointer"
            : "bg-slate-100 text-slate-400 cursor-not-allowed"
        )}
      >
        إصدار الإشعار الدائن
      </button>

      {!reason && hasSelection && (
        <p className="mt-2 text-center text-xs text-slate-400">
          يجب اختيار سبب الإرجاع أولاً
        </p>
      )}
      {!hasSelection && (
        <p className="mt-2 text-center text-xs text-slate-400">
          اختر صنفاً واحداً على الأقل
        </p>
      )}
    </div>
  );
}
