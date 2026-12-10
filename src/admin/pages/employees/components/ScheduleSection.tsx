import { cn } from "@/shared/lib/utils";
import { EmpSectionCard } from "./shared/EmpSectionCard";
import type { DayOfWeekNum } from "@/admin/services/staffSchedules.service";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScheduleRow {
  day: DayOfWeekNum;
  label: string;
  isOff: boolean;
  startTime: string;
  endTime: string;
}

interface Props {
  schedule: ScheduleRow[];
  onChange: (day: DayOfWeekNum, patch: Partial<Omit<ScheduleRow, "day" | "label">>) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const DEFAULT_SCHEDULE: ScheduleRow[] = [
  { day: 0, label: "الأحد",     isOff: false, startTime: "09:00", endTime: "17:00" },
  { day: 1, label: "الاثنين",   isOff: false, startTime: "09:00", endTime: "17:00" },
  { day: 2, label: "الثلاثاء",  isOff: false, startTime: "09:00", endTime: "17:00" },
  { day: 3, label: "الأربعاء",  isOff: false, startTime: "09:00", endTime: "17:00" },
  { day: 4, label: "الخميس",   isOff: false, startTime: "09:00", endTime: "17:00" },
  { day: 5, label: "الجمعة",    isOff: true,  startTime: "09:00", endTime: "17:00" },
  { day: 6, label: "السبت",     isOff: true,  startTime: "09:00", endTime: "17:00" },
];

// Time options: every 30 minutes 06:00 → 23:00
const TIME_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  for (let h = 6; h <= 23; h++) {
    opts.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 23) opts.push(`${String(h).padStart(2, "0")}:30`);
  }
  return opts;
})();

// ─── Component ────────────────────────────────────────────────────────────────

export function ScheduleSection({ schedule, onChange }: Props) {
  const workDays  = schedule.filter(r => !r.isOff).length;

  return (
    <EmpSectionCard
      title="جدول الدوام"
      hint="حدد أوقات عمل الأخصائي لكل يوم. يُستخدم لحساب المواعيد المتاحة."
    >
      <div className="space-y-3">
        {/* Summary badge */}
        <p className="text-xs text-slate-400 text-right">
          {workDays} أيام عمل في الأسبوع
        </p>

        {/* Days grid */}
        <div className="space-y-2">
          {schedule.map(row => (
            <div
              key={row.day}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 transition",
                row.isOff
                  ? "border-slate-100 bg-slate-50"
                  : "border-indigo-100 bg-white"
              )}
            >
              {/* Day name */}
              <span
                className={cn(
                  "w-20 shrink-0 text-sm font-semibold text-right",
                  row.isOff ? "text-slate-400" : "text-slate-700"
                )}
              >
                {row.label}
              </span>

              {/* Off toggle */}
              <button
                type="button"
                onClick={() => onChange(row.day, { isOff: !row.isOff })}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer",
                  row.isOff
                    ? "bg-slate-200 text-slate-500 hover:bg-slate-300"
                    : "bg-indigo-100 text-indigo-600 hover:bg-indigo-200"
                )}
              >
                {row.isOff ? "إجازة" : "دوام"}
              </button>

              {/* Time pickers — hidden when off */}
              {!row.isOff ? (
                <div className="flex flex-1 items-center gap-2 justify-end">
                  <span className="text-xs text-slate-400 shrink-0">إلى</span>
                  <TimeSelect
                    value={row.endTime}
                    options={TIME_OPTIONS}
                    onChange={v => onChange(row.day, { endTime: v })}
                  />
                  <span className="text-xs text-slate-400 shrink-0">من</span>
                  <TimeSelect
                    value={row.startTime}
                    options={TIME_OPTIONS}
                    onChange={v => onChange(row.day, { startTime: v })}
                  />
                </div>
              ) : (
                <span className="flex-1 text-xs text-slate-300 text-left">—</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </EmpSectionCard>
  );
}

// ─── Small inline select ──────────────────────────────────────────────────────

function TimeSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 cursor-pointer hover:border-indigo-300 transition focus:outline-none focus:ring-2 focus:ring-indigo-300"
      dir="ltr"
    >
      {options.map(opt => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
