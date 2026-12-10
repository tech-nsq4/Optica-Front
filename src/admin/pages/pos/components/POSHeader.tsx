import { Clock } from "lucide-react";

interface POSHeaderProps {
  holdsCount: number;
  onShowPending: () => void;
}

export function POSHeader({ holdsCount, onShowPending }: POSHeaderProps) {
  return (
    <div className="mb-4 flex shrink-0 items-start justify-between">
      <div className="text-right">
        <h1 className="text-2xl font-extrabold text-slate-800">نقطة البيع</h1>
        <p className="text-xs text-slate-400 mt-1">أضف الأصناف، اربط الوصفة، وأكمل عملية البيع.</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onShowPending}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          <Clock className="h-4 w-4 text-slate-400" />
          السلال المعلّقة ({holdsCount})
        </button>
      </div>
    </div>
  );
}
