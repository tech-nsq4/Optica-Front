import { cn } from "@/shared/lib/utils";
import type { Distribution } from "./helpers/constants";
import { inputCls, labelCls, TAX_OPTIONS } from "./helpers/constants";

interface Props {
  distribution: Distribution;
  setDistribution: (dist: Distribution) => void;
  hasInsurance: boolean;
  isEmpty: boolean;
  insuranceStr: string;
  setInsuranceStr: (val: string) => void;
  discountStr: string;
  setDiscountStr: (val: string) => void;
  taxKey: string;
  setTaxKey: (key: string) => void;
  totalInHalalas: number;
}

export function FinancialSection({
  distribution,
  setDistribution,
  hasInsurance,
  isEmpty,
  insuranceStr,
  setInsuranceStr,
  discountStr,
  setDiscountStr,
  taxKey,
  setTaxKey,
  totalInHalalas,
}: Props) {
  return (
    <div className="space-y-3">
      <div>
        <span className={labelCls}>توزيع السداد</span>
        <div className="grid grid-cols-1 gap-1 rounded-lg bg-slate-100 p-1">
          {([
            { k: "customer" as const, l: "كاش / عميل" },
            { k: "insurance_full" as const, l: "تأمين كامل" },
            { k: "shared" as const, l: "مشتركة (INS/+CUS)" },
          ]).map(o => (
            <button
              key={o.k}
              onClick={() => setDistribution(o.k)}
              disabled={o.k !== "customer" && (!hasInsurance || isEmpty)}
              className={cn(
                "rounded-md py-1.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
                distribution === o.k
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500"
              )}
            >
              {o.l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className={labelCls}>حصة التأمين (ر.س)</span>
          <input
            type="number"
            dir="ltr"
            min={0}
            disabled={isEmpty || distribution !== "shared"}
            value={
              distribution === "insurance_full"
                ? (totalInHalalas / 100).toFixed(2)
                : insuranceStr
            }
            onChange={e => setInsuranceStr(e.target.value)}
            className={cn(inputCls, "disabled:bg-slate-50")}
          />
        </div>
        <div>
          <span className={labelCls}>الخصم (ر.س)</span>
          <input
            type="number"
            dir="ltr"
            min={0}
            disabled={isEmpty}
            value={discountStr}
            onChange={e => setDiscountStr(e.target.value)}
            className={cn(inputCls, "disabled:bg-slate-50")}
          />
        </div>
      </div>

      <div>
        <span className={labelCls}>المعاملة الضريبية لهذه الفاتورة</span>
        <select value={taxKey} onChange={e => setTaxKey(e.target.value)} className={inputCls}>
          {TAX_OPTIONS.map(t => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
