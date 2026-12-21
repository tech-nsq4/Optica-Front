import { Clock } from "lucide-react";
import type { CartItem } from "../../types";

interface Props {
  cart: CartItem[];
  onHold: () => void;
}

export function InvoicePanelHeader({ cart, onHold }: Props) {
  const totalQty = cart.reduce((a, i) => a + i.qty, 0);

  return (
    <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-4">
      <h2 className="text-base font-bold text-slate-900">عملية البيع الحالية</h2>
      <div className="flex items-center gap-2">
        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">{totalQty} قطع</span>
        {cart.length > 0 && (
          <button
            onClick={onHold}
            title="تعليق السلة"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-amber-50 text-amber-700 transition hover:bg-amber-100"
          >
            <Clock className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}