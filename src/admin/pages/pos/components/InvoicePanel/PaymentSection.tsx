import { cn } from "@/shared/lib/utils";
import type { PayKey } from "./helpers/constants";
import { inputCls, labelCls, PAY_METHODS } from "./helpers/constants";
import { fmt } from "./helpers/utils";

interface Props {
  split: boolean;
  setSplit: (val: boolean) => void;
  method: PayKey;
  setMethod: (method: PayKey) => void;
  splitAmts: Record<PayKey, string>;
  setSplitAmts: (amts: Record<PayKey, string>) => void;
  reference: string;
  setReference: (ref: string) => void;
  customerPays: number;
  splitOk: boolean;
  nonCash: boolean;
}

export function PaymentSection({
  split,
  setSplit,
  method,
  setMethod,
  splitAmts,
  setSplitAmts,
  reference,
  setReference,
  customerPays,
  splitOk,
  nonCash,
}: Props) {
  return (
    <div className="space-y-3 border-t border-slate-100 px-4 py-3">
      <label className="flex cursor-pointer items-center justify-start gap-2 text-xs font-semibold text-slate-700">
        تقسيم الدفع
        <input
          type="checkbox"
          checked={split}
          onChange={e => setSplit(e.target.checked)}
          className="h-4 w-4 accent-indigo-600"
        />
      </label>

      {split ? (
        <>
          {PAY_METHODS.map(m => (
            <div key={m.key}>
              <span className={labelCls}>{m.label} (ر.س)</span>
              <input
                type="number"
                dir="ltr"
                min={0}
                value={splitAmts[m.key]}
                onChange={e =>
                  setSplitAmts({ ...splitAmts, [m.key]: e.target.value })
                }
                className={inputCls}
              />
            </div>
          ))}
          {nonCash && (
            <div>
              <span className={labelCls}>مراجع السداد غير النقدي</span>
              <input
                value={reference}
                onChange={e => setReference(e.target.value)}
                className={inputCls}
              />
            </div>
          )}
          <p
            className={cn(
              "text-right text-[11px] leading-relaxed",
              splitOk ? "text-indigo-600" : "text-slate-500"
            )}
          >
            {splitOk
              ? "المجموع مطابق للمطلوب ✓"
              : `المجموع يجب أن يساوي المطلوب الآن (${fmt(
                  customerPays
                )} ر.س)، سجّل فقط مبالغ تأكد استلامها.`}
          </p>
        </>
      ) : (
        <>
          <div>
            <span className={labelCls}>طريقة سداد العميل</span>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as PayKey)}
              className={inputCls}
            >
              {PAY_METHODS.map(m => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {method !== "cash" && (
            <div>
              <span className={labelCls}>مرجع السداد</span>
              <input
                value={reference}
                onChange={e => setReference(e.target.value)}
                className={inputCls}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
