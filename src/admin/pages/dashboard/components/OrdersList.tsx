import { useNavigate } from "react-router-dom";
import { PackageCheck } from "lucide-react";
import { orderStatusConfig } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { Card, CardHeader, EmptyState, CURRENCY, moneyFromHalalas, focusRing, scrollbar } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

export function OrdersList({ data }: { data: DashboardData }) {
  const navigate = useNavigate();
  const orders = data.ready_orders;

  return (
    <Card>
      <CardHeader title="جاهزة للتسليم" count={data.kpis.orders.ready} />

      {orders.length === 0 ? (
        <EmptyState icon={PackageCheck} text="لا توجد طلبات جاهزة حالياً" />
      ) : (
        <ul className={cn("max-h-[360px] flex-1 space-y-1 lg:max-h-none", scrollbar)}>
          {orders.map((order) => {
            const cfg =
              orderStatusConfig[order.status as keyof typeof orderStatusConfig] ??
              orderStatusConfig.ready;
            return (
              <li
                key={order.id}
                className="flex items-center gap-2 rounded-xl pe-2 transition hover:bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => navigate("/admin/orders")}
                  className={cn(
                    "flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-start",
                    focusRing,
                  )}
                >
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", cfg.dot)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">
                      {order.customer_name}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {order.id} · المتبقي{" "}
                      <span className="tabular-nums">{moneyFromHalalas(order.remaining_amount)}</span> {CURRENCY}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className={cn(
                    "shrink-0 cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600",
                    focusRing,
                  )}
                >
                  إشعار
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
