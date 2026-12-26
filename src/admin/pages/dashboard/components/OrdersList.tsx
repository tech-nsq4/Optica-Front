import { useNavigate } from "react-router-dom";
import { PackageCheck, ChevronLeft } from "lucide-react";
import { orderStatusConfig } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { Card, CardHeader, EmptyState, LinkButton, CURRENCY, moneyFromHalalas, focusRing, scrollbar } from "./shared";
import { usePermissions } from "@/admin/hooks/usePermissions";
import type { DashboardData } from "@/admin/services/dashboard.service";

export function OrdersList({ data }: { data: DashboardData }) {
  const navigate    = useNavigate();
  const permissions = usePermissions();
  const canViewOrders = permissions.includes("*") || permissions.includes("orders.view");
  const orders = data.ready_orders;

  if (!canViewOrders) return null;

  return (
    <Card>
      <CardHeader
        title="جاهزة للتسليم"
        icon={PackageCheck}
        count={data.kpis.orders.ready}
        aside={<LinkButton onClick={() => navigate("/orders")}>عرض الكل</LinkButton>}
      />

      {orders.length === 0 ? (
        <EmptyState icon={PackageCheck} text="لا توجد طلبات جاهزة حالياً" />
      ) : (
        <ul className={cn("max-h-[360px] flex-1 space-y-1 lg:max-h-none", scrollbar)}>
          {orders.map((order) => {
            const cfg =
              orderStatusConfig[order.status as keyof typeof orderStatusConfig] ?? orderStatusConfig.ready;
            return (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => navigate("/orders")}
                  className={cn(
                    "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-slate-50",
                    focusRing
                  )}
                >
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", cfg.dot)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">
                      {order.customer_name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                      #{order.id}
                      {order.branch_name ? ` · ${order.branch_name}` : ""} · المتبقي{" "}
                      <span className="tabular-nums">{moneyFromHalalas(order.remaining_amount)}</span> {CURRENCY}
                    </span>
                  </span>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", cfg.badge)}>
                    {cfg.label}
                  </span>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:-translate-x-0.5 group-hover:text-indigo-400" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}