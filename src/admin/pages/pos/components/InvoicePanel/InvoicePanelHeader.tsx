import { Clock } from "lucide-react";
import type { CartItem } from "../../types";

interface Props {
  cart: CartItem[];
  onHold: () => void;
}

export function InvoicePanelHeader({ cart, onHold }: Props) {
  const totalQty = cart.reduce((a, i) => a + i.qty, 0);

  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
      <h2 className="text-base font-bold text-slate-800">عملية البيع الحالية</h2>
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
          {totalQty} قطع
        </span>
        {cart.length > 0 && (
          <button
            onClick={onHold}
            className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700 hover:bg-amber-100 transition cursor-pointer"
            title="تعليق السلة"
          >
            <Clock className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
}
