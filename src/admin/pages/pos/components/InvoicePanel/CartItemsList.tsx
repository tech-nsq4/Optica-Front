import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import type { CartItem } from "../../types";
import type { POSProduct } from "@/admin/services/pos.service";
import { fmt } from "./helpers/utils";

interface Props {
  cart: CartItem[];
  onRemove: (id: number) => void;
  onAdd: (p: POSProduct) => void;
  onDecrease: (id: number) => void;
}

export function CartItemsList({ cart, onRemove, onAdd, onDecrease }: Props) {
  if (cart.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 py-3 text-xs text-slate-400">
        <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
        أضف صنفًا إلى عملية البيع
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {cart.map(item => (
        <li key={item.product.id} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
          <div className="min-w-0 flex-1 text-right">
            <p className="truncate text-xs font-bold text-slate-800">{item.product.name}</p>
            <p className="text-[11px] text-slate-400">
              {fmt(item.product.price)} × {item.qty}
            </p>
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-white">
            <button onClick={() => onAdd(item.product)} aria-label="زيادة" className="flex h-7 w-7 cursor-pointer items-center justify-center text-slate-500 hover:text-indigo-600">
              <Plus className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-xs font-bold text-slate-800">{item.qty}</span>
            <button onClick={() => onDecrease(item.product.id)} aria-label="نقصان" className="flex h-7 w-7 cursor-pointer items-center justify-center text-slate-500 hover:text-indigo-600">
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="w-[72px] text-left text-xs font-extrabold text-slate-800">{fmt(item.product.price * item.qty)}</span>

          <button onClick={() => onRemove(item.product.id)} aria-label="حذف" className="cursor-pointer text-slate-300 transition hover:text-red-500">
            <X className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}