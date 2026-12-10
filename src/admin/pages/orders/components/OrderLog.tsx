import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { ORDER_STEPS, SHADOW, STATUS_LABEL, type GlassesOrder, type OrderStatus } from "..";

interface OrderLogProps {
  order: GlassesOrder;
  status: OrderStatus;
}

export function OrderLog({ order, status }: OrderLogProps) {
  const log = order.log ?? [];
  const loggedStatuses = new Set(log.map((e) => e.status));

  const extraEntries = ORDER_STEPS.filter(
    (s) =>
      !loggedStatuses.has(s) &&
      ORDER_STEPS.indexOf(s) <= ORDER_STEPS.indexOf(status)
  ).map((s) => ({
    status: s,
    note: "جاري المعالجة...",
    by: "–",
    date: "–",
    time: "–",
    done: false,
  }));

  const allLog = [...log, ...extraEntries].sort(
    (a, b) => ORDER_STEPS.indexOf(b.status) - ORDER_STEPS.indexOf(a.status)
  );

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">سجل الطلب</h3>
      <div className="relative">
        {allLog.map((entry, i) => {
          const isCurrent = entry.status === status && !entry.done;

          return (
            <div key={`${entry.status}-${i}`} className="flex gap-3 pb-5 last:pb-0 relative">
              {/* Connecting line */}
              {i < allLog.length - 1 && (
                <div className="absolute right-[13px] top-7 bottom-0 w-0.5 bg-slate-100" />
              )}

              {/* Icon */}
              <div className="shrink-0 mt-0.5">
                {entry.done ? (
                  <CheckCircle2 className="h-7 w-7 text-indigo-500" />
                ) : isCurrent ? (
                  <Circle className="h-7 w-7 text-indigo-300" />
                ) : (
                  <Circle className="h-7 w-7 text-slate-200" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 text-right pt-0.5">
                <p
                  className={cn(
                    "text-sm font-bold",
                    isCurrent ? "text-indigo-600" : "text-slate-700"
                  )}
                >
                  {STATUS_LABEL[entry.status]}
                </p>
                {entry.date !== "–" && (
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {entry.date} · {entry.time} · {entry.by}
                  </p>
                )}
                {entry.note !== "جاري المعالجة..." && (
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    «{entry.note}»
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
