import { cn } from "@/shared/lib/utils";
import { Database, Globe, ListTodo, MessageSquare, HardDrive, CreditCard, Archive, Wifi, ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { HealthItem } from "@/super-admin/services/dashboard.service";

interface Props {
  health: HealthItem[];
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const iconMap: Record<string, React.ElementType> = {
  application:      Database,
  database:         Database,
  queue:            ListTodo,
  zatca_production: Globe,
  zatca_simulation: Globe,
  sms:              MessageSquare,
  whatsapp:         Wifi,
  payment:          CreditCard,
  backup:           HardDrive,
};

const statusStyle = {
  ok:    { ic: "bg-emerald-50 text-emerald-500", bc: "bg-emerald-50 text-emerald-600", dot: "bg-emerald-400", label: "يعمل" },
  warn:  { ic: "bg-orange-50 text-orange-400",   bc: "bg-orange-50 text-orange-500",   dot: "bg-orange-400",  label: "تحذير" },
  error: { ic: "bg-red-50 text-red-500",         bc: "bg-red-50 text-red-500",         dot: "bg-red-400",     label: "خطأ" },
};

export function SystemStatus({ health }: Props) {
  const navigate = useNavigate();
  const okCount = health.filter((h) => h.status === "ok").length;
  const allOk = health.length > 0 && okCount === health.length;

  return (
    <div
      dir="rtl"
      className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800">حالة الأنظمة</h2>
          {health.length > 0 && (
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                allOk ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-500"
              )}
            >
              {okCount} من {health.length} تعمل
            </span>
          )}
        </div>

        <button
          onClick={() => navigate("/status")}
          className="flex cursor-pointer items-center gap-0.5 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
        >
          التفاصيل
          <ChevronLeft className="h-3 w-3" />
        </button>
      </div>

      <ul
        className="space-y-1 overflow-y-auto [&::-webkit-scrollbar]:hidden"
        style={{ maxHeight: "320px", scrollbarWidth: "none" }}
      >
        {health.map((s) => {
          const Icon = iconMap[s.key] ?? Archive;
          const st = statusStyle[s.status] ?? statusStyle.ok;

          return (
            <li
              key={s.key}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
            >
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", st.ic)}>
                <Icon className="h-[18px] w-[18px]" />
              </div>

              <div className="min-w-0 flex-1">
                <p dir="auto" className="truncate text-start text-sm font-semibold text-slate-700">
                  {s.label}
                </p>
                {s.detail && (
                  <p dir="auto" className="mt-0.5 truncate text-start text-[11px] text-slate-400">
                    {s.detail}
                  </p>
                )}
              </div>

              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  st.bc
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                {st.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}