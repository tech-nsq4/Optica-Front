import { useState } from "react";
import { Loader2, ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { ModalShell } from "./ModalShell";
import { ErrorBox } from "./ErrorBox";
import { SELECT_CLS, PAY_METHODS, PAY_METHODS_MAP, moneyFromHalalas, type GlassesOrder } from "..";
import type { DeliverPayload } from "@/admin/services/orders.service";

interface DeliverModalProps {
  order: GlassesOrder;
  isPending: boolean;
  error: string | null;
  onConfirm: (payload: DeliverPayload) => void;
  onClose: () => void;
}

export function DeliverModal({
  order,
  isPending,
  error,
  onConfirm,
  onClose,
}: DeliverModalProps) {
  const [method, setMethod] = useState(PAY_METHODS[0]);
  const [ref, setRef] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    onConfirm({
      payments: [
        {
          method: PAY_METHODS_MAP[method] || "cash",
          amount: order.remaining,
          reference: ref || undefined,
        },
      ],
    });
  };

  return (
    <ModalShell
      title="تسليم وتحصيل المتبقي"
      onClose={onClose}
      busy={isPending}
      footer={
        <>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!confirmed || isPending}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition active:scale-95",
              confirmed && !isPending
                ? "cursor-pointer bg-indigo-700 text-white hover:bg-indigo-600"
                : "cursor-not-allowed bg-slate-200 text-slate-400"
            )}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> جاري التسليم...
              </>
            ) : (
              "تأكيد التسليم"
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            إلغاء
          </button>
        </>
      }
    >
      {/* المبلغ المتبقي */}
      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
        <span className="text-sm font-bold text-slate-500">المتبقي</span>
        <span className="text-xl font-extrabold text-slate-800 tabular-nums">
          {moneyFromHalalas(order.remaining)}{" "}
          <span className="text-xs font-medium text-slate-400">ر.س</span>
        </span>
      </div>

      {/* طريقة الدفع */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
          طريقة الدفع
        </label>
        <div className="relative">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={SELECT_CLS}
          >
            {PAY_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        </div>
      </div>

      {/* رقم العملية */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
          رقم العملية
        </label>
        <input
          type="text"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          placeholder="من إيصال الجهاز"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:bg-white transition text-right placeholder:text-slate-300"
        />
      </div>

      {/* Checkbox التأكيد */}
      <button
        type="button"
        role="checkbox"
        aria-checked={confirmed}
        onClick={() => setConfirmed((v) => !v)}
        className="group flex w-full cursor-pointer select-none items-center justify-start gap-3 text-right"
      >
        <span
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
            confirmed
              ? "border-indigo-600 bg-indigo-600"
              : "border-slate-300 group-hover:border-indigo-400"
          )}
        >
          {confirmed && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
        </span>
        <span className="text-sm text-slate-700">
          العميل جرّب النظارة وتأكد من الرؤية والمقاس
        </span>
      </button>

      {error && <ErrorBox message={error} />}
    </ModalShell>
  );
}
