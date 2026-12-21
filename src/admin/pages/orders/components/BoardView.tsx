import { OrderCard } from "./OrderCard";
import { ORDER_COLUMNS, SHADOW, type OrderStatus, type GlassesOrder } from "..";

type Board = Record<OrderStatus, GlassesOrder[]>;

interface BoardViewProps {
  board: Board;
  isLoading: boolean;
  onMoveOrder: (orderId: string, toStatus: OrderStatus) => void;
}

export function BoardView({ board, isLoading, onMoveOrder }: BoardViewProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ORDER_COLUMNS.map((col) => (
          <div key={col.key} className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <div className="h-4 w-6 rounded-full bg-slate-200 animate-pulse" />
              <div className="h-4 w-20 rounded-lg bg-slate-200 animate-pulse" />
            </div>
            {[1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-white h-40 animate-pulse"
                style={{ boxShadow: SHADOW }}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {ORDER_COLUMNS.map((col) => {
        const cards = board[col.key];
        return (
          <div key={col.key} className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-bold text-slate-700">{col.label}</h2>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 px-1.5 text-[10px] font-bold text-slate-500">
                {cards.length}
              </span>
            </div>

            {cards.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 h-24 flex items-center justify-center">
                <p className="text-xs text-slate-300">لا توجد طلبات</p>
              </div>
            ) : (
              cards.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  status={col.key}
                  onMove={onMoveOrder}
                />
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}
