import { MessageSquare } from "lucide-react";
import { SHADOW, customerName, type GlassesOrder } from "..";

interface CustomerCardProps {
  order: GlassesOrder;
  onMessage: () => void;
}

export function CustomerCard({ order, onMessage }: CustomerCardProps) {
  const name = customerName(order.customer);

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">العميل</h3>
      
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600 shrink-0">
          {name[0] ?? "؟"}
        </div>
        <div className="text-right">
          <p className="font-bold text-slate-800">{name}</p>
          <p className="text-xs text-slate-400">
            <span dir="ltr">{order.customerPhone}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-start mb-4">
        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {order.customerTier}
        </span>
      </div>

      <button
        type="button"
        onClick={onMessage}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 text-slate-400" />
        مراسلة العميل
      </button>
    </div>
  );
}
