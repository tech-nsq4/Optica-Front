import { useState, type ReactNode } from "react";
import { AlertCircle, Info, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Distribution } from "./helpers/constants";
import type { POSCustomer } from "@/admin/services/pos.service";
import { inputCls, labelCls, TAX_OPTIONS } from "./helpers/constants";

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
  isVerifyingInsurance?: boolean;
}

const DISTRIBUTION_OPTIONS = [
  { k: "customer", l: "عميل (كاش)" },
  { k: "insurance_full", l: "تأمين كامل" },
  { k: "shared", l: "مشتركة" },
] as const satisfies ReadonlyArray<{ k: Distribution; l: string }>;

const CARD = "rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,.06),0_8px_24px_-10px_rgba(15,23,42,.16)]";

function Notice({ tone, children }: { tone: "rose" | "amber"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-[11px] font-medium leading-5",
        tone === "rose" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
      )}
    >
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

function Info2({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-xs font-bold text-slate-800">
        <bdi dir="ltr">{value}</bdi>
      </p>
    </div>
  );
}

export function FinancialSection({
  distribution, setDistribution, isEmpty, insuranceStr, setInsuranceStr, discountStr, setDiscountStr,
  taxKey, setTaxKey, totalInHalalas, remainingCap, insuranceExceedsCap, insuranceExpired, selectedCustomer,
  priorApprovals = [], onVerifyInsurance, isVerifyingInsurance = false,
}: Props) {
  const [priorApproval, setPriorApproval] = useState("");

  const insuranceInputValue = distribution === "insurance_full" ? (totalInHalalas / 100).toFixed(2) : insuranceStr;
  const usesInsurance = distribution !== "customer";
  const ins = selectedCustomer?.insurance ?? null;
  const maskedPolicy = ins?.policy_no ? `●●●● ${ins.policy_no.slice(-3)}` : "—";
  const overCap = insuranceExceedsCap && distribution === "shared";

  return (
    <div className="space-y-3">
      {/* ── توزيع السداد ── */}
      <div className={CARD}>
        <span className={labelCls}>توزيع السداد</span>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {DISTRIBUTION_OPTIONS.map(o => (
            <button
              key={o.k}
              type="button"
              onClick={() => setDistribution(o.k)}
              className={cn(
                "cursor-pointer rounded-lg py-2 text-[11px] font-bold transition duration-150",
                distribution === o.k
                  ? "bg-white text-indigo-700 shadow-[0_1px_2px_rgba(15,23,42,.08),0_4px_10px_-4px_rgba(79,70,229,.3)]"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              {o.l}
            </button>
          ))}
        </div>

        {usesInsurance && ins && insuranceExpired && (
          <Notice tone="rose">الوثيقة منتهية ({ins.expiry_date || "—"}) ولا يمكن احتساب تأمين.</Notice>
        )}
        {usesInsurance && !ins && <Notice tone="amber">اختر عميلًا مؤمَّنًا لاحتساب حصة التأمين.</Notice>}
      </div>

      {/* ── أهلية التأمين ── */}
      {usesInsurance && (
        <div className={CARD}>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <ShieldCheck className="h-[18px] w-[18px]" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">أهلية التأمين</h3>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Info2 label="رقم الوثيقة" value={maskedPolicy} />
            <Info2 label="الفئة" value={ins?.tier || "—"} />
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            التحقق من سريان التغطية فقط، وليس موافقة على الخدمة أو تحديدًا لمبلغ التأمين.
          </p>

          <button
            type="button"
            onClick={onVerifyInsurance}
            disabled={!ins || !onVerifyInsurance || isVerifyingInsurance}
            className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100"
          >
            {isVerifyingInsurance ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {isVerifyingInsurance ? "جارٍ التحقق..." : "تحقق من التأمين"}
          </button>

          <div className="mt-4">
            <label htmlFor="prior-approval" className={labelCls}>الموافقة المسبقة</label>
            <select
              id="prior-approval"
              value={priorApproval}
              onChange={e => setPriorApproval(e.target.value)}
              className={inputCls}
            >
              <option value="">
                {priorApprovals.length === 0 ? "لا توجد موافقات معتمدة لهذا العميل" : "اختر الموافقة المسبقة"}
              </option>
              {priorApprovals.map(a => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
            {!priorApproval && (
              <p className="mt-2 text-[11px] leading-5 text-slate-400">
                اطلب الموافقة المسبقة من شاشة الفحص وسجّل ردها قبل البيع بالتأمين.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── المبالغ والضريبة ── */}
      <div className={CARD}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={labelCls}>حصة التأمين (ر.س)</span>
            <input
              type="number" inputMode="decimal" dir="ltr" min={0} step={0.01}
              disabled={isEmpty || distribution !== "shared"}
              value={insuranceInputValue}
              onChange={e => setInsuranceStr(e.target.value)}
              className={cn(inputCls, "disabled:bg-slate-50", overCap && "ring-2 ring-amber-300")}
            />
          </div>
          <div>
            <span className={labelCls}>الخصم (ر.س)</span>
            <input
              type="number" inputMode="decimal" dir="ltr" min={0} step={0.01}
              disabled={isEmpty}
              value={discountStr}
              onChange={e => setDiscountStr(e.target.value)}
              className={cn(inputCls, "disabled:bg-slate-50")}
            />
          </div>
        </div>
        {overCap && (
          <Notice tone="amber">تتجاوز السقف المتبقي ({(remainingCap / 100).toFixed(2)} ر.س).</Notice>
        )}

        <div className="mt-3">
          <span className={labelCls}>المعاملة الضريبية لهذه الفاتورة</span>
          <select value={taxKey} onChange={e => setTaxKey(e.target.value)} className={inputCls}>
            {TAX_OPTIONS.map(t => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}