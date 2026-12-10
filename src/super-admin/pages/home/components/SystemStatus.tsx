import { cn } from "@/shared/lib/utils";
import { Database, Globe, ListTodo, MessageSquare, HardDrive, CreditCard, Archive, Wifi } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { HealthItem } from "@/super-admin/services/dashboard.service";

interface Props {
  health: HealthItem[];
}

const iconMap: Record<string, React.ElementType> = {
  application:        Database,
  database:           Database,
  queue:              ListTodo,
  zatca_production:   Globe,
  zatca_simulation:   Globe,
  sms:                MessageSquare,
  whatsapp:           Wifi,
  payment:            CreditCard,
  backup:             HardDrive,
};

const statusStyle = {
  ok:    { ic: "bg-emerald-50 text-emerald-500", bc: "bg-emerald-50 text-emerald-600", label: "يعمل",   progress: 100, pc: "bg-emerald-400" },
  warn:  { ic: "bg-orange-50 text-orange-400",  bc: "bg-orange-50 text-orange-500",   label: "تحذير",  progress: 40,  pc: "bg-orange-400" },
  error: { ic: "bg-red-50 text-red-500",        bc: "bg-red-50 text-red-500",          label: "خطأ",    progress: 10,  pc: "bg-red-400" },
};

export function SystemStatus({ health }: Props) {
  const navigate = useNavigate();

  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <span
          onClick={() => navigate("/status")}
          className="text-xs font-medium text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors"
        >
          التفاصيل
        </span>
        <h2 className="text-sm font-bold text-slate-700">حالة الأنظمة</h2>
      </div>

      <ul
        className="space-y-2 overflow-y-auto
          [&::-webkit-scrollbar]:w-1
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-slate-200"
        style={{ maxHeight: "320px" }}
      >
        {health.map((s) => {
          const Icon = iconMap[s.key] ?? Archive;
          const st   = statusStyle[s.status] ?? statusStyle.ok;

          return (
            <li key={s.key} className="rounded-xl p-3 transition-colors" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
              <div className="flex items-center gap-3">
                <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", st.ic)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", st.bc)}>
                      {st.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 truncate max-w-[140px] text-right">{s.label}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100">
                    <div className={cn("h-1.5 rounded-full", st.pc)} style={{ width: `${st.progress}%` }} />
                  </div>
                  {s.detail && (
                    <p className="mt-1 text-[11px] text-slate-400 text-right truncate">{s.detail}</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
