import { useState, useEffect } from "react";
import { Plus, Trash2, Loader2, CalendarDays } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../settingsData";
import { useAppStore } from "@/shared/store/useAppStore";
import {
  staffSchedulesService,
  type DayOfWeekNum,
} from "@/admin/services/staffSchedules.service";
import { useTeam } from "@/admin/hooks/useTeam";

// ─── Constants ────────────────────────────────────────────────────────────────

const DAY_LABELS: Record<DayOfWeekNum, string> = {
  0: "الأحد",
  1: "الاثنين",
  2: "الثلاثاء",
  3: "الأربعاء",
  4: "الخميس",
  5: "الجمعة",
  6: "السبت",
};

const ALL_DAYS: DayOfWeekNum[] = [0, 1, 2, 3, 4, 5, 6];

const TIME_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  for (let h = 6; h <= 23; h++) {
    opts.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 23) opts.push(`${String(h).padStart(2, "0")}:30`);
  }
  return opts;
})();

// ─── Types ────────────────────────────────────────────────────────────────────

interface ScheduleRow {
  day: DayOfWeekNum;
  startsAt: string;
  endsAt: string;
  savedId?: number;
  dirty: boolean;
  saving: boolean;
  deleting: boolean;
}

function buildDefaultRows(): ScheduleRow[] {
  return ALL_DAYS.map(day => ({
    day,
    startsAt: "09:00",
    endsAt:   "17:00",
    dirty:    false,
    saving:   false,
    deleting: false,
  }));
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export function ExaminersTab() {
  const adminUser = useAppStore(s => s.adminUser);
  const branchId  = adminUser?.default_branch_id ?? 0;

  // جلب الموظفين كلهم — نفلتر على أخصائي بصريات
  const { data: teamData, isLoading: teamLoading } = useTeam({ status: "active", per_page: 100 });
  const allMembers = teamData?.data.members ?? [];
  const examiners  = allMembers.filter(m =>
    m.role.key === "optician" ||
    m.role.name.includes("أخصائي") ||
    m.role.name.includes("اخصائي")
  );

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rows,       setRows]       = useState<ScheduleRow[]>(buildDefaultRows());
  const [loading,    setLoading]    = useState(false);
  const [errorMsg,   setErrorMsg]   = useState<string | null>(null);

  // لما يتغير الأخصائي المختار، جيب جدوله
  useEffect(() => {
    if (!selectedId || !branchId) return;
    setLoading(true);
    setErrorMsg(null);
    staffSchedulesService.list(branchId).then(res => {
      const schedules = res.data.schedules.filter(s => s.examiner_id === selectedId);
      setRows(buildDefaultRows().map(row => {
        const found = schedules.find(s => s.day_of_week === row.day);
        if (found) {
          return { ...row, startsAt: found.starts_at, endsAt: found.ends_at, savedId: found.id, dirty: false };
        }
        return row;
      }));
    }).catch(e => {
      setErrorMsg(e instanceof Error ? e.message : "خطأ في التحميل");
    }).finally(() => setLoading(false));
  }, [selectedId, branchId]);

  function updateRow(day: DayOfWeekNum, patch: Partial<ScheduleRow>) {
    setRows(prev => prev.map(r => r.day === day ? { ...r, ...patch, dirty: true } : r));
  }

  async function saveRow(day: DayOfWeekNum) {
    if (!selectedId || !branchId) return;
    const row = rows.find(r => r.day === day);
    if (!row) return;

    setRows(prev => prev.map(r => r.day === day ? { ...r, saving: true } : r));
    setErrorMsg(null);

    try {
      if (row.savedId) {
        await staffSchedulesService.update(row.savedId, {
          starts_at: row.startsAt,
          ends_at:   row.endsAt,
        });
      } else {
        const res = await staffSchedulesService.create({
          examiner_id: selectedId,
          branch_id:   branchId,
          day_of_week: day,
          starts_at:   row.startsAt,
          ends_at:     row.endsAt,
        });
        setRows(prev => prev.map(r =>
          r.day === day ? { ...r, savedId: res.data.schedule.id } : r
        ));
      }
      setRows(prev => prev.map(r =>
        r.day === day ? { ...r, dirty: false, saving: false } : r
      ));
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "خطأ في الحفظ");
      setRows(prev => prev.map(r => r.day === day ? { ...r, saving: false } : r));
    }
  }

  async function deleteRow(day: DayOfWeekNum) {
    const row = rows.find(r => r.day === day);
    if (!row?.savedId) return;

    setRows(prev => prev.map(r => r.day === day ? { ...r, deleting: true } : r));
    try {
      await staffSchedulesService.delete(row.savedId);
      setRows(prev => prev.map(r =>
        r.day === day ? { ...r, savedId: undefined, dirty: false, deleting: false } : r
      ));
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "خطأ في الحذف");
      setRows(prev => prev.map(r => r.day === day ? { ...r, deleting: false } : r));
    }
  }

  const selectedName = examiners.find(e => e.id === selectedId)?.name;

  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-bold text-slate-800">جداول دوام الأخصائيين</h2>
        </div>
        <p className="text-xs text-slate-400">اختر أخصائياً لتعيين أوقات دوامه الأسبوعية</p>
      </div>

      <div className="p-6 space-y-6">

        {/* Examiner selector */}
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-3 text-right">الأخصائيين</p>

          {teamLoading ? (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />جاري التحميل...
            </div>
          ) : examiners.length === 0 ? (
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-6 text-center">
              <p className="text-sm text-slate-400">لا يوجد موظفون بدور أخصائي بصريات.</p>
              <p className="text-xs text-slate-300 mt-1">أضف موظفاً من صفحة الموظفين واختر له دور "أخصائي بصريات".</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {examiners.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedId(ex.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition cursor-pointer",
                    selectedId === ex.id
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  )}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                    {ex.name.trim()[0]}
                  </span>
                  {ex.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Schedule rows */}
        {selectedId && (
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-3 text-right">
              جدول الأسبوع — {selectedName}
            </p>

            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : (
              <div className="space-y-2">
                {rows.map(row => (
                  <div
                    key={row.day}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 transition",
                      row.savedId ? "border-indigo-100 bg-white" : "border-slate-100 bg-slate-50"
                    )}
                  >
                    {/* Day name */}
                    <span className={cn(
                      "w-20 shrink-0 text-sm font-semibold text-right",
                      row.savedId ? "text-slate-700" : "text-slate-400"
                    )}>
                      {DAY_LABELS[row.day]}
                    </span>

                    {/* Status */}
                    <span className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                      row.savedId
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-slate-100 text-slate-400"
                    )}>
                      {row.savedId ? "● مضاف" : "○ غير مضاف"}
                    </span>

                    {/* Times */}
                    <div className="flex flex-1 items-center gap-2 justify-end">
                      <span className="text-xs text-slate-400 shrink-0">إلى</span>
                      <TimeSelect value={row.endsAt}   onChange={v => updateRow(row.day, { endsAt: v })}   />
                      <span className="text-xs text-slate-400 shrink-0">من</span>
                      <TimeSelect value={row.startsAt} onChange={v => updateRow(row.day, { startsAt: v })} />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {(row.dirty || !row.savedId) && (
                        <button
                          onClick={() => saveRow(row.day)}
                          disabled={row.saving}
                          className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60"
                        >
                          {row.saving
                            ? <Loader2 className="h-3 w-3 animate-spin" />
                            : <Plus className="h-3 w-3" />
                          }
                          {row.savedId ? "تحديث" : "إضافة"}
                        </button>
                      )}
                      {row.savedId && !row.dirty && (
                        <button
                          onClick={() => deleteRow(row.day)}
                          disabled={row.deleting}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition cursor-pointer disabled:opacity-40"
                        >
                          {row.deleting
                            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            : <Trash2 className="h-3.5 w-3.5" />
                          }
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <p className="text-xs text-red-500 text-right">{errorMsg}</p>
        )}
      </div>
    </div>
  );
}

// ─── Time select ──────────────────────────────────────────────────────────────

function TimeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 cursor-pointer hover:border-indigo-300 transition focus:outline-none focus:ring-2 focus:ring-indigo-200"
      dir="ltr"
    >
      {TIME_OPTIONS.map(t => (
        <option key={t} value={t}>{t}</option>
      ))}
    </select>
  );
}
