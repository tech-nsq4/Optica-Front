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
      <div className="flex flex-col items-center gap-2 py-5 text-slate-300">
        <ShoppingBag className="h-8 w-8" strokeWidth={1.5} />
        <p className="text-xs">أضف صنفًا إلى عملية البيع</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {cart.map(item => (
        <li key={item.product.id} className="rounded-lg bg-slate-50 px-3 py-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 text-right">
              <p className="truncate text-xs font-bold text-slate-700">{item.product.name}</p>
              <p className="font-mono text-[10px] text-slate-400" dir="ltr">
                {item.product.sku}
              </p>
            </div>
            <button
              onClick={() => onRemove(item.product.id)}
              className="mt-0.5 text-slate-300 hover:text-red-400 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onAdd(item.product)}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
              <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
              <button
                onClick={() => onDecrease(item.product.id)}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
            </div>
            <span className="text-xs font-extrabold text-slate-800">
              {fmt(item.product.price * item.qty)}{" "}
              <span className="text-[10px] font-normal text-slate-400">ر.س</span>
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
