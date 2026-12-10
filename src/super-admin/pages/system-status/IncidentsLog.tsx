import { History } from "lucide-react";
import type { Incident } from "@/super-admin/services/health.service";
import { incidentSeverityColor, formatIncidentDate } from "./statusData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  incidents: Incident[];
  loading?: boolean;
}

export function IncidentsLog({ incidents, loading }: Props) {
  return (
    <div className="card bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h2 className="text-base font-bold text-slate-800 mb-2 text-right">سجل الأعطال</h2>

      <ul className="divide-y divide-slate-100">
        {loading &&
          [0, 1].map((i) => (
            <li key={i} className="py-3.5">
              <div className="h-5 animate-pulse rounded bg-slate-50" />
            </li>
          ))}

        {!loading && incidents.length === 0 && (
          <li className="flex flex-col items-center gap-2 py-8 text-slate-300">
            <History className="h-7 w-7" />
            <p className="text-xs text-slate-400">لا توجد أعطال مسجلة</p>
          </li>
        )}

        {!loading &&
          incidents.map((inc) => (
            <li key={inc.id} className="flex items-start gap-3 py-3.5">
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-white ${incidentSeverityColor(inc)}`}
              >
                {formatIncidentDate(inc.occurred_on)}
              </span>
              <div className="flex-1 text-right">
                <p className="text-sm font-bold text-slate-800" dir="auto">
                  {inc.title}
                </p>
                <p className="text-xs text-slate-400 mt-0.5" dir="auto">
                  {inc.detail}
                </p>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}
