import { cn } from "@/shared/lib/utils";
import { useState } from "react";
import type { Distribution } from "./helpers/constants";
import type { POSCustomer } from "@/admin/services/pos.service";
import { inputCls, labelCls, TAX_OPTIONS } from "./helpers/constants";
import { AlertCircle, CheckCircle, Shield } from "lucide-react";

interface PriorApprovalOption {
  id: string;
  label: string;
}

interface Props {
  distribution: Distribution;
  setDistribution: (dist: Distribution) => void;
  hasInsurance?: boolean;
  isEmpty: boolean;
  insuranceStr: string;
  setInsuranceStr: (val: string) => void;
  discountStr: string;
  setDiscountStr: (val: string) => void;
  taxKey: string;
  setTaxKey: (key: string) => void;
  totalInHalalas: number;
  opticalCap?: number;
  remainingCap: number;
  insuranceExceedsCap: boolean;
  insuranceExpired: boolean;
  selectedCustomer: POSCustomer | null;
  /** قائمة الموافقات المسبقة اللي راجعة من الـ Backend */
  priorApprovals?: PriorApprovalOption[];
  /** بتتنفذ لما المستخدم يضغط "تحقق من التأمين" */
  onVerifyInsurance?: () => void;
  /** حالة التحقق من التأمين */
  isVerifyingInsurance?: boolean;
}

const DISTRIBUTION_OPTIONS = [
  { k: "customer", l: "كاش / عميل" },
  { k: "insurance_full", l: "تأمين كامل" },
  { k: "shared", l: "مشتركة (INS/+CUS)" },
] as const satisfies ReadonlyArray<{ k: Distribution; l: string }>;

export function FinancialSection({
  distribution,
  setDistribution,
  isEmpty,
  insuranceStr,
  setInsuranceStr,
  discountStr,
  setDiscountStr,
  taxKey,
  setTaxKey,
  totalInHalalas,
  remainingCap,
  insuranceExceedsCap,
  insuranceExpired,
  selectedCustomer,
  priorApprovals = [],
  onVerifyInsurance,
  isVerifyingInsurance = false,
}: Props) {
  const [policyType, setPolicyType] = useState("وثيقة وطنية");
  const [priorApproval, setPriorApproval] = useState("");

  const insuranceInputValue =
    distribution === "insurance_full"
      ? (totalInHalalas / 100).toFixed(2)
      : insuranceStr;

  const usesInsurance = distribution !== "customer";
  const customerInsurance = selectedCustomer?.insurance ?? null;
  const policyNo = customerInsurance?.policy_no;
  const maskedPolicy = policyNo ? `●●●● -${policyNo.slice(-3)}` : "—";

  return (
    <div className="space-y-3">
      <div>
        <span className={labelCls}>توزيع السداد</span>
        <div className="grid grid-cols-1 gap-1 rounded-lg bg-slate-100 p-1">
          {DISTRIBUTION_OPTIONS.map((o) => (
            <button
              key={o.k}
              type="button"
              onClick={() => setDistribution(o.k)}
              className={cn(
                "rounded-md py-1.5 text-xs font-bold cursor-pointer",
                distribution === o.k
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500"
              )}
            >
              {o.l}
            </button>
          ))}
        </div>

        {/* رسائل تحذير للتأمين */}
        {usesInsurance && customerInsurance && insuranceExpired && (
          <div className="flex items-start gap-2 mt-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2">
            <AlertCircle className="h-3.5 w-3.5 text-rose-600 mt-0.5 shrink-0" />
            <p className="text-[11px] text-rose-700 text-right">
              الوثيقة منتهية ({customerInsurance.expiry_date || "—"}) - لا يمكن احتساب تأمين
            </p>
          </div>
        )}

        {usesInsurance && !customerInsurance && (
          <div className="flex items-start gap-2 mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-[11px] text-amber-700 text-right">
              يجب اختيار عميل مؤمَّن لاحتساب حصة التأمين
            </p>
          </div>
        )}
      </div>

      {/* قسم التحقق من أهلية التأمين */}
      {usesInsurance && (
        <div className="rounded-xl border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 to-slate-50 p-4 space-y-3.5">
          <div className="flex items-center gap-2 pb-3 border-b border-indigo-200">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100">
              <Shield className="h-5 w-5 text-indigo-600" />
            </div>
            <h3 className="text-sm font-bold text-indigo-900">أهلية التأمين</h3>
          </div>

          {/* رسالة التحقق من سريان التغطية */}
          <div className="flex items-start gap-2.5 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-3 shadow-sm">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
            <p className="text-xs text-green-800 text-right leading-relaxed font-medium">
              التحقق من سريان التغطية، وليس موافقة على الخدمة أو تحديد مبلغ التأمين.
            </p>
          </div>

          {/* نوع الوثيقة + رقم الوثيقة */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="policy-type"
                className={cn(labelCls, "block text-slate-700 font-semibold text-[11px]")}
              >
                نوع الوثيقة
              </label>
              <select
                id="policy-type"
                value={policyType}
                onChange={(e) => setPolicyType(e.target.value)}
                className={cn(
                  inputCls,
                  "font-semibold border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                )}
              >
                <option value="وثيقة وطنية">وثيقة وطنية</option>
                <option value="وثيقة خاصة">وثيقة خاصة</option>
              </select>
            </div>
            <div>
              <span className={cn(labelCls, "block text-slate-700 font-semibold text-[11px]")}>
                رقم الوثيقة
              </span>
              <div
                className="rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 font-bold tracking-wider shadow-sm"
                dir="ltr"
              >
                {maskedPolicy}
              </div>
            </div>
          </div>

          {/* رسالة ربط الأهلية */}
          <div className="rounded-lg bg-slate-100 px-3 py-2.5 border border-slate-200">
            <p className="text-xs text-slate-600 text-center leading-relaxed font-medium">
              ربط الأهلية عبر مقبل على هذه السعة.
            </p>
          </div>

          {/* زر التحقق */}
          <button
            type="button"
            onClick={onVerifyInsurance}
            disabled={!customerInsurance || !onVerifyInsurance || isVerifyingInsurance}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border-2 border-indigo-300 bg-white px-4 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-400 active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
          >
            <Shield className="h-5 w-5" />
            {isVerifyingInsurance ? "جارٍ التحقق..." : "تحقق من التأمين"}
          </button>

          {/* الموافقة المسبقة */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <label
                htmlFor="prior-approval"
                className={cn(labelCls, "text-slate-700 font-semibold")}
              >
                الموافقة المسبقة
              </label>
              <span className="text-red-500 text-sm font-bold">*</span>
            </div>
            <select
              id="prior-approval"
              value={priorApproval}
              onChange={(e) => setPriorApproval(e.target.value)}
              className={cn(
                inputCls,
                "font-medium",
                !priorApproval
                  ? "border-amber-400 bg-amber-50 text-amber-900"
                  : "border-slate-300"
              )}
            >
              <option value="">
                {priorApprovals.length === 0
                  ? "لا توجد موافقات معتمدة لهذا العميل"
                  : "اختر الموافقة المسبقة"}
              </option>
              {priorApprovals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            {!priorApproval && (
              <div className="mt-2 rounded-lg bg-blue-50 border border-blue-200 px-3 py-2.5">
                <p className="text-[11px] text-blue-700 text-right leading-relaxed font-medium">
                  💡 اطلب الموافقة المسبقة من شاشة الفحص، وسجّل ردها قبل البيع بالتأمين.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className={labelCls}>حصة التأمين (ر.س)</span>
          <input
            type="number"
            inputMode="decimal"
            dir="ltr"
            min={0}
            step={0.01}
            disabled={isEmpty || distribution !== "shared"}
            value={insuranceInputValue}
            onChange={(e) => setInsuranceStr(e.target.value)}
            className={cn(
              inputCls,
              "disabled:bg-slate-50",
              insuranceExceedsCap && distribution === "shared" && "border-amber-500 bg-amber-50"
            )}
          />
          {insuranceExceedsCap && distribution === "shared" && (
            <p className="text-[10px] text-amber-600 mt-1 text-right">
              ⚠️ تتجاوز السقف المتبقي ({(remainingCap / 100).toFixed(2)} ر.س)
            </p>
          )}
        </div>
        <div>
          <span className={labelCls}>الخصم (ر.س)</span>
          <input
            type="number"
            inputMode="decimal"
            dir="ltr"
            min={0}
            step={0.01}
            disabled={isEmpty}
            value={discountStr}
            onChange={(e) => setDiscountStr(e.target.value)}
            className={cn(inputCls, "disabled:bg-slate-50")}
          />
        </div>
      </div>

      <div>
        <span className={labelCls}>المعاملة الضريبية لهذه الفاتورة</span>
        <select
          value={taxKey}
          onChange={(e) => setTaxKey(e.target.value)}
          className={inputCls}
        >
          {TAX_OPTIONS.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}