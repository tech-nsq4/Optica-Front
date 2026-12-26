import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { type GlassesOrder, type OrderStatus, SHADOW } from "..";
import { moneyFromHalalas } from "../utils/format";

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string }> = {
  new:       { label: "طلب جديد",        color: "bg-indigo-50 text-indigo-600" },
  lab:       { label: "في المعمل",        color: "bg-amber-50 text-amber-600" },
  quality:   { label: "الجودة والتركيب", color: "bg-purple-50 text-purple-600" },
  ready:     { label: "جاهزة للتسليم",    color: "bg-emerald-50 text-emerald-600" },
  delivered: { label: "سُلِّمت",          color: "bg-slate-100 text-slate-500" },
};

const HEADERS = [
  "رقم الطلب",
  "العميل",
  "الإطار والعدسة",
  "المعمل",
  "الموعد",
  "الحالة",
  "المتبقي",
  "",
];

// خطوط الجدول: فاصل رأسي بين كل الأعمدة (في RTL الفاصل على الشمال) وفاصل أفقي بين الصفوف
const TH =
  "px-4 py-3 text-xs font-semibold text-slate-500 whitespace-nowrap align-middle border-l border-slate-200 last:border-l-0";
const TD =
  "px-4 py-3 align-middle border-l border-slate-200 last:border-l-0";

type OrderRow = GlassesOrder & { stage?: string };

interface Props {
  // الفلترة (بحث / معمل / متأخرة) بتتعمل في الصفحة قبل ما توصل هنا
  orders: OrderRow[];
}

function getStatus(order: OrderRow): OrderStatus {
  const raw = order.stage ?? "";
  if (raw === "qc") return "quality";
  return raw in STATUS_CONFIG ? (raw as OrderStatus) : "new";
}

function getCustomerName(order: GlassesOrder): string {
  const c = order.customer as unknown;
  if (c && typeof c === "object") return (c as { name?: string }).name ?? "—";
  return (c as string | null | undefined) || "—";
}

function getRemaining(order: GlassesOrder): number {
  // لو السيرفر باعت المتبقي (حتى لو صفر) نستخدمه زي ما هو.
  // الحساب اليدوي بس لو القيمة مش موجودة أصلًا.
  if (typeof order.remaining === "number") return order.remaining;
  const calculated = order.total - (order.insurance || 0) - (order.deposit || 0);
  return Math.max(0, calculated);
}

export function OrdersTableView({ orders }: Props) {
  const navigate = useNavigate();

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden border border-slate-200"
      style={{ boxShadow: SHADOW }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse" dir="rtl">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              {HEADERS.map((h, i) => (
                <th key={i} className={TH}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const cfg = STATUS_CONFIG[getStatus(order)];
              const lensLine = [order.lensType ?? order.lensModel, order.power]
                .filter(Boolean)
                .join(" · ");

              return (
                <tr
                  key={order.id}
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="border-b border-slate-200 last:border-b-0 hover:bg-slate-50 transition cursor-pointer"
                >
                  <td className={cn(TD, "text-xs font-bold text-indigo-600 whitespace-nowrap")}>
                    {order.id}
                  </td>
                  <td className={cn(TD, "text-sm font-semibold text-slate-700 whitespace-nowrap")}>
                    {getCustomerName(order)}
                  </td>
                  <td className={TD}>
                    <p className="text-xs font-semibold text-slate-700">{order.brand || "—"}</p>
                    {lensLine && <p className="text-[11px] text-slate-400">{lensLine}</p>}
                  </td>
                  <td className={cn(TD, "text-xs text-slate-500 whitespace-nowrap")}>
                    {order.lab || "—"}
                  </td>
                  <td className={cn(TD, "whitespace-nowrap")}>
                    <DuePill order={order} />
                  </td>
                  <td className={cn(TD, "whitespace-nowrap")}>
                    <span
                      className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold", cfg.color)}
                    >
                      {cfg.label}
                    </span>
                  </td>
                  <td
                    className={cn(
                      TD,
                      "text-xs font-bold text-slate-700 whitespace-nowrap tabular-nums",
                    )}
                  >
                    {moneyFromHalalas(getRemaining(order))}
                  </td>
                  <td className={TD}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/orders/${order.id}`);
                      }}
                      className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition cursor-pointer"
                    >
                      تفاصيل <ChevronLeft className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="flex h-28 items-center justify-center border-t border-slate-200">
          <p className="text-sm text-slate-400">لا توجد نتائج</p>
        </div>
      )}
    </div>
  );
}

function DuePill({ order }: { order: GlassesOrder }) {
  const label = order.dueLabel || order.dueDate;

  if (order.isLate) {
    return (
      <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
        {label || "متأخر"}
      </span>
    );
  }
  if (order.dueType === "today") {
    return (
      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        {label || "اليوم"}
      </span>
    );
  }
  return <span className="text-[11px] text-slate-500">{label || "—"}</span>;
}