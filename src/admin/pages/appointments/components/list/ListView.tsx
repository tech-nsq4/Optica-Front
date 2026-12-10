import { cn } from "@/shared/lib/utils";
import { SHADOW, STATUS_CONFIG, TYPE_CONFIG } from "../../constants";
import type { Appointment } from "../../types";
import type { ApiExaminer } from "@/admin/services/appointments.service";

const AVATAR_COLORS = [
  "bg-indigo-500", "bg-violet-500", "bg-rose-500",
  "bg-teal-500",   "bg-amber-500",  "bg-cyan-500",
];

const TH = "px-4 py-3 text-right text-xs font-bold text-slate-500 border-l border-slate-200 last:border-l-0";
const TD = "px-4 py-4 text-right align-middle border-l border-slate-100 last:border-l-0";

function formatTimeTo12Hour(time: string): string {
  const [hour24, minute] = time.split(":");
  const h = parseInt(hour24);
  const period = h >= 12 ? "م" : "ص";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

interface Props {
  appts:     Appointment[];
  examiners: ApiExaminer[];
  onAppt:    (a: Appointment) => void;
}

export function ListView({ appts, examiners, onAppt }: Props) {
  return (
    <div className="rounded-2xl bg-white" style={{ boxShadow: SHADOW }}>
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[760px] table-fixed border-collapse" dir="rtl">
          <colgroup>
            <col style={{ width: "11%" }} />  
            <col style={{ width: "22%" }} /> 
            <col style={{ width: "19%" }} /> 
            <col style={{ width: "25%" }} /> 
            <col style={{ width: "13%" }} /> 
            <col style={{ width: "10%" }} /> 
          </colgroup>

          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-100">
              <th className={TH}>الوقت</th>
              <th className={TH}>العميل</th>
              <th className={TH}>النوع</th>
              <th className={TH}>الطبيب</th>
              <th className={TH}>الحالة</th>
              <th className={TH}><span className="sr-only">تفاصيل</span></th>
            </tr>
          </thead>

          <tbody>
            {appts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-14 text-center text-sm text-slate-400">
                  لا توجد مواعيد
                </td>
              </tr>
            ) : appts.map(a => {
              const cfg         = STATUS_CONFIG[a.status] ?? STATUS_CONFIG["confirmed"];
              const typeCfg     = TYPE_CONFIG[a.type]     ?? TYPE_CONFIG["other"];
              const { Icon }    = typeCfg;
              const examinerIdx = examiners.findIndex(e => String(e.id) === a.doctorId);
              const examiner    = examinerIdx >= 0 ? examiners[examinerIdx] : undefined;
              const avatarBg    = AVATAR_COLORS[examinerIdx >= 0 ? examinerIdx % AVATAR_COLORS.length : 0];

              return (
                <tr key={a.id} onClick={() => onAppt(a)}
                  className="border-b border-slate-200 last:border-b-0 even:bg-slate-50/60 hover:bg-indigo-50/50 transition cursor-pointer">

                  <td className={TD}>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-700 leading-none">{formatTimeTo12Hour(a.time)}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{a.date}</p>
                      </div>
                      {a.isNew && !a.viewedAt && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white animate-pulse">
                          !
                        </span>
                      )}
                    </div>
                  </td>

                  <td className={TD}>
                    <p className="text-sm font-semibold text-slate-700 leading-none truncate">{a.customer}</p>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">
                      <span dir="ltr" className="inline-block">{a.phone}</span>
                    </p>
                  </td>

                  <td className={TD}>
                    <div className="flex items-center justify-start gap-2">
                      <div className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-lg", typeCfg.iconBg)}>
                        <Icon className={cn("h-3.5 w-3.5", typeCfg.iconColor)} />
                      </div>
                      <span className="text-xs text-slate-600 truncate">{typeCfg.label}</span>
                    </div>
                  </td>

                  <td className={TD}>
                    <div className="flex items-center justify-start gap-2">
                      <div className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
                        avatarBg
                      )}>
                        {examiner?.name?.trim()?.[0] ?? "؟"}
                      </div>
                      <span className="text-xs text-slate-600 truncate">{examiner?.name ?? "—"}</span>
                    </div>
                  </td>

                  <td className={TD}>
                    <span className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
                      cfg.color
                    )}>
                      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dot)} />
                      {cfg.label}
                    </span>
                  </td>

                  <td className={TD}>
                    <button
                      onClick={e => { e.stopPropagation(); onAppt(a); }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition cursor-pointer whitespace-nowrap"
                    >
                      تفاصيل
                    </button>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
