import { Banknote, CheckCircle2, CircleAlert, CreditCard, Landmark, Wallet } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { PayKey } from "./helpers/constants";
import { inputCls, labelCls, PAY_METHODS } from "./helpers/constants";

interface Props {
  split: boolean;
  setSplit: (val: boolean) => void;
  method: PayKey;
  setMethod: (method: PayKey) => void;
  splitAmts: Record<PayKey, string>;
  setSplitAmts: (amts: Record<PayKey, string>) => void;
  reference: string;
  setReference: (ref: string) => void;
  /** المطلوب من العميل بالهللة */
  customerPays: number;
  splitOk: boolean;
  nonCash: boolean;
}

const CARD = "rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,.06),0_8px_24px_-10px_rgba(15,23,42,.16)]";
const NO_SPIN = "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

function iconFor(key: string) {
  const k = key.toLowerCase();
  if (k.includes("cash")) return Banknote;
  if (k.includes("transfer") || k.includes("bank")) return Landmark;
  if (k.includes("card") || k.includes("mada")) return CreditCard;
  return Wallet;
}

export function PaymentSection({
  split, setSplit, method, setMethod, splitAmts, setSplitAmts, reference, setReference, customerPays, splitOk, nonCash,
}: Props) {
  const target = customerPays / 100;
  const paid = PAY_METHODS.reduce((sum, m) => sum + (Number(splitAmts[m.key]) || 0), 0);
  const remaining = +(target - paid).toFixed(2);

  function fillRemaining(key: PayKey) {
    const current = Number(splitAmts[key]) || 0;
    setSplitAmts({ ...splitAmts, [key]: Math.max(0, +(remaining + current).toFixed(2)).toString() });
  }

  return (
    <div className="space-y-3">
      {/* ── تبديل تقسيم الدفع ── */}
      <div className={cn(CARD, "flex items-center gap-3")}>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">تقسيم الدفع</p>
          <p className="text-[11px] text-slate-500">وزّع المبلغ على أكثر من طريقة سداد</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={split}
          onClick={() => setSplit(!split)}
          className={cn(
            "flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200",
            split ? "justify-end bg-indigo-600" : "justify-start bg-slate-300"
          )}
        >
          <span className="h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,.3)]" />
        </button>
      </div>

      <div className={CARD}>
        {split ? (
          <div className="space-y-2">
            {PAY_METHODS.map(m => {
              const Icon = iconFor(m.key);
              const hasAmt = (Number(splitAmts[m.key]) || 0) > 0;
              return (
                <div key={m.key} className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800">{m.label}</p>
                    {remaining > 0 && !hasAmt ? (
                      <button
                        type="button"
                        onClick={() => fillRemaining(m.key)}
                        className="cursor-pointer text-[10px] font-semibold text-indigo-600 hover:underline"
                      >
                        تعبئة المتبقي
                      </button>
                    ) : (
                      <p className="text-[10px] text-slate-400">ر.س</p>
                    )}
                  </div>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    value={splitAmts[m.key]}
                    onChange={e => setSplitAmts({ ...splitAmts, [m.key]: e.target.value })}
                    className={cn(inputCls, NO_SPIN, "!w-28 text-center font-bold")}
                  />
                </div>
              );
            })}

            {nonCash && (
              <div className="pt-1">
                <span className={labelCls}>مراجع السداد غير النقدي</span>
                <input value={reference} onChange={e => setReference(e.target.value)} className={inputCls} />
              </div>
            )}

            <div
              className={cn(
                "mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold",
                splitOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              )}
            >
              {splitOk ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <CircleAlert className="h-4 w-4 shrink-0" />}
              <span className="flex-1">
                {splitOk
                  ? "المجموع مطابق للمطلوب"
                  : remaining > 0
                  ? `المتبقي ${remaining.toFixed(2)} ر.س`
                  : `المبلغ يزيد ${Math.abs(remaining).toFixed(2)} ر.س عن المطلوب`}
              </span>
            </div>
            {!splitOk && (
              <p className="px-1 text-[11px] leading-5 text-slate-400">سجّل فقط مبالغ تأكدت من استلامها.</p>
            )}
          </div>
        ) : (
          <>
            <span className={labelCls}>طريقة سداد العميل</span>
            <div className="grid grid-cols-2 gap-2">
              {PAY_METHODS.map(m => {
                const Icon = iconFor(m.key);
                const active = method === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl p-2.5 text-right transition duration-150",
                      active
                        ? "bg-indigo-50 text-indigo-800 shadow-[0_0_0_2px_rgba(99,102,241,.55),0_8px_18px_-8px_rgba(79,70,229,.4)]"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm", active ? "bg-indigo-600 text-white" : "bg-white text-slate-500")}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {method !== "cash" && (
              <div className="mt-3">
                <span className={labelCls}>مرجع السداد</span>
                <input value={reference} onChange={e => setReference(e.target.value)} className={inputCls} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}