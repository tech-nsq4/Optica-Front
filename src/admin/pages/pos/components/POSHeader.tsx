import { Clock, ShoppingCart } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface POSHeaderProps {
  holdsCount: number;
  onShowPending: () => void;
}

export function POSHeader({ holdsCount, onShowPending }: POSHeaderProps) {
  return (
    <div className="mb-3 flex shrink-0 items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-[0_2px_8px_rgba(15,23,42,.06)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50">
          <ShoppingCart className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-extrabold text-slate-800">نقطة البيع</h1>
      </div>
      <button
        onClick={onShowPending}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-[0_2px_4px_rgba(15,23,42,.04),0_10px_28px_-10px_rgba(15,23,42,.14)] transition hover:text-slate-900"
      >
        <Clock className="h-4 w-4 text-slate-400" />
        السلال المعلّقة
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
            holdsCount > 0 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
          )}
        >
          {holdsCount}
        </span>
      </button>
    </div>
  );
}