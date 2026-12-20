import { History } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Incident } from "@/super-admin/services/health.service";
import { incidentSeverityColor, formatIncidentDate } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  incidents: Incident[];
  loading?: boolean;
}

export function IncidentsLog({ incidents, loading }: Props) {
  return (
    <div
      dir="rtl"
      className="rounded-2xl bg-white p-5 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-800">سجل الأعطال</h2>
        {!loading && incidents.length > 0 && (
          <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 ring-1 ring-slate-100">
            {incidents.length}
          </span>
        )}
      </div>

      <ul className="space-y-1">
        {loading &&
          [0, 1].map((i) => (
            <li key={i} className="py-2">
              <div className="h-12 animate-pulse rounded-xl bg-slate-50" />
            </li>
          ))}

        {!loading && incidents.length === 0 && (
          <li className="flex flex-col items-center gap-3 py-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
              <History className="h-7 w-7" />
            </span>
            <p className="text-xs text-slate-400">لا توجد أعطال مسجلة</p>
          </li>
        )}

        {!loading &&
          incidents.map((inc) => (
            <li
              key={inc.id}
              className="flex items-start gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50"
            >
              <span
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-sm",
                  incidentSeverityColor(inc)
                )}
              >
                {formatIncidentDate(inc.occurred_on)}
              </span>
              <div className="min-w-0 flex-1">
                <p dir="auto" className="text-start text-sm font-bold text-slate-800">
                  {inc.title}
                </p>
                <p dir="auto" className="mt-0.5 text-start text-xs text-slate-400">
                  {inc.detail}
                </p>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}