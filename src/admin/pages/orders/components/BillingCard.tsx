import { cn } from "@/shared/lib/utils";
import { SHADOW, moneyFromHalalas, type GlassesOrder, type OrderStatus } from "..";

interface BillingRowProps {
  label: string;
  value: string;
  strong?: boolean;
}

function BillingRow({ label, value, strong }: BillingRowProps) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={cn(
          strong
            ? "text-sm font-bold text-slate-500"
            : "text-xs text-slate-400"
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums",
          strong
            ? "text-xl font-extrabold text-slate-800"
            : "text-sm text-slate-600"
        )}
      >
        {value}
      </span>
    </div>
  );
}

interface BillingCardProps {
  order: GlassesOrder;
  status: OrderStatus;
  onOpenDeliver: () => void;
}

export function BillingCard({ order, status, onOpenDeliver }: BillingCardProps) {
  const canDeliver = status === "ready";

  // Calculate remaining if not provided or is 0
  const calculatedRemaining = order.total - (order.insurance || 0) - (order.deposit || 0);
  const remaining = order.remaining > 0 ? order.remaining : calculatedRemaining;

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">الحساب</h3>

      <div className="space-y-2.5">
        <BillingRow label="إجمالي الطلب" value={moneyFromHalalas(order.total)} />
        <BillingRow label="على التأمين" value={moneyFromHalalas(order.insurance)} />
        <BillingRow label="العربون المدفوع" value={moneyFromHalalas(order.deposit)} />
        <div className="border-t border-slate-100 pt-3">
          <BillingRow
            strong
            label="المتبقي عند الاستلام"
            value={moneyFromHalalas(remaining)}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!canDeliver}
        onClick={canDeliver ? onOpenDeliver : undefined}
        className={cn(
          "mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition",
          canDeliver
            ? "bg-emerald-600 text-white hover:bg-emerald-500 active:scale-[.98] cursor-pointer"
            : "bg-slate-100 text-slate-400 cursor-not-allowed"
        )}
      >
        تسليم وتحصيل المتبقي
      </button>

      {!canDeliver && (
        <p className="text-[11px] text-slate-400 text-center mt-2">
          يُتاح التسليم بعد نقل الطلب إلى «جاهزة للتسليم».
        </p>
      )}
    </div>
  );
}