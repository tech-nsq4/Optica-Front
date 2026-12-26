import { useNavigate } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import { Clock, ChevronLeft } from "lucide-react";
import { useUpdateOrderStage } from "@/admin/hooks/useOrders";
import { SHADOW, FRAME_IMAGES, frameSourceLabel, type GlassesOrder, type OrderStatus } from "..";
import { customerName, localToApiStage, moneyFromHalalas } from "..";

interface Props {
  order:   GlassesOrder;
  status:  OrderStatus;
  onMove?: (id: string, to: OrderStatus) => void;
}

export function OrderCard({ order, status, onMove }: Props) {
  const navigate    = useNavigate();
  const updateStage = useUpdateOrderStage();
  const imgSrc      = FRAME_IMAGES[order.frameImage ?? "rect"] ?? FRAME_IMAGES["rect"];

  // Calculate remaining if not provided or is 0
  const calculatedRemaining = order.total - (order.insurance || 0) - (order.deposit || 0);
  const remaining = order.remaining > 0 ? order.remaining : calculatedRemaining;

  function open() { navigate(`/orders/${order.id}`); }

  function handleMove(to: OrderStatus) {
    onMove?.(order.id, to);
    updateStage.mutate(
      { orderId: order.id, payload: { stage: localToApiStage(to) as never } },
      {
        onError: () => {
          onMove?.(order.id, status);
        },
      },
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={e => { if (e.key === "Enter" && e.target === e.currentTarget) open(); }}
      className={cn(
        "rounded-2xl bg-white px-4 pt-3 pb-4 flex flex-col gap-2 cursor-pointer transition hover:shadow-md hover:-translate-y-0.5",
        order.isLate && "ring-1 ring-rose-200"
      )}
      style={{ boxShadow: SHADOW }}
    >
      {/* Frame image */}
      <div className="rounded-xl overflow-hidden bg-slate-50 h-20 flex items-center justify-center">
        <img src={imgSrc} alt="إطار" className="h-14 w-auto object-contain" />
      </div>

      {/* Order id + due badge */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold text-slate-400 tracking-wide">{order.id}</span>
        <DueBadge order={order} />
      </div>

      {/* Customer */}
      <p className="font-bold text-slate-800 text-right leading-tight">{customerName(order.customer)}</p>

      {/* Lens info */}
      <div className="text-right">
        <p className="text-xs text-slate-500 leading-snug">
          {order.brand}
          {order.lensType ? <span className="text-slate-400"> · {order.lensType}</span> : null}
          {order.lensModel && order.lensModel !== order.lensType ? (
            <span className="text-slate-400"> · {order.lensModel}</span>
          ) : null}
        </p>
        <p className="text-[11px] text-slate-400">
          {[order.power, order.lab].filter(Boolean).join(" · ")}
        </p>
        {frameSourceLabel(order.frameSource) && (
          <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
            {frameSourceLabel(order.frameSource)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
        <span className="text-[10px] text-slate-400">متبقي</span>
        <span className="text-xs font-bold text-slate-700 tabular-nums">{moneyFromHalalas(remaining)}</span>
      </div>

      {/* Time chip */}
      {order.time && (
        <div className="flex items-center justify-start gap-1">
          <Clock className="h-3 w-3 text-emerald-400" aria-hidden="true" />
          <span className="text-[10px] text-slate-400">أُشعر</span>
          <span className="text-[11px] font-semibold text-emerald-600">{order.time}</span>
        </div>
      )}

      {/* Stage action buttons */}
      {status === "new" && (
        <button
          onClick={e => { e.stopPropagation(); handleMove("lab"); }}
          disabled={updateStage.isPending}
          className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500 active:scale-[.98] transition cursor-pointer disabled:opacity-60"
        >
          أرسل للمعمل
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      )}
      {status === "lab" && (
        <button
          onClick={e => { e.stopPropagation(); handleMove("quality"); }}
          disabled={updateStage.isPending}
          className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500 active:scale-[.98] transition cursor-pointer disabled:opacity-60"
        >
          وصل للمحل
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      )}
      {status === "ready" && (
        <button
          onClick={e => { e.stopPropagation(); open(); }}
          className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500 active:scale-[.98] transition cursor-pointer"
        >
          تسليم للعميل
        </button>
      )}
    </div>
  );
}

// ─── Due badge ────────────────────────────────────────────────────────────────

function DueBadge({ order }: { order: GlassesOrder }) {
  if (order.isLate) {
    return (
      <span className="flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-500">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
        {order.dueLabel}
      </span>
    );
  }
  if (order.dueType === "today") {
    return (
      <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-500">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        {order.dueLabel}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
      {order.dueLabel}
    </span>
  );
}