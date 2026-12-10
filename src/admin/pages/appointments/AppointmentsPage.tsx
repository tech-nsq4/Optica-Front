import { useState, useMemo, useRef } from "react";
import { Plus, CalendarDays, AlertCircle } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { SHADOW } from "./constants";
import type { Appointment, ApptStatus } from "./types";
import { ListView } from "./components/list/ListView";
import { DoctorPills } from "./components/filters/DoctorPills";
import { SearchBox } from "./components/filters/SearchBox";
import { CalendarPicker } from "./components/filters/CalendarPicker";
import { NewApptModal } from "./components/modals/new-appt";
import { ApptDetailModal } from "./components/modals/appt-detail";
import { AppointmentsLoadingSkeleton } from "./components/list/AppointmentsLoadingSkeleton";
import { StatsCards } from "./components/stats/StatsCards";
import { useAppointmentsDay, useUpdateAppointment } from "@/admin/hooks/useAppointments";
import { useTeam } from "@/admin/hooks/useTeam";
import type { ApiExaminer } from "@/admin/services/appointments.service";
import { mapApiAppt } from "./utils/mapApiAppt";
import { todayLocalISO } from "./utils/dates";

export function AppointmentsPage() {
  const adminUser = useAppStore(s => s.adminUser);
  const branchId  = adminUser?.default_branch_id ?? 1;

  const [selectedDay,  setSelectedDay]  = useState(() => todayLocalISO());
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [search,       setSearch]       = useState("");
  const [localAppts,   setLocalAppts]   = useState<Appointment[]>([]);
  const [statusOverrides, setStatusOverrides] = useState<Record<string, ApptStatus>>({});
  const [showNew,      setShowNew]      = useState(false);
  const [newDefaults,  setNewDefaults]  = useState<{ date?: string; time?: string }>({});
  const [activeAppt,   setActiveAppt]   = useState<Appointment | null>(null);
  const [showCal,      setShowCal]      = useState(false);
  const calAnchorRef = useRef<HTMLDivElement>(null);

  const dayQuery   = useAppointmentsDay(selectedDay, branchId);
  const teamQuery  = useTeam({ status: "active", per_page: 100 });
  const updateAppt = useUpdateAppointment();

  const knownExaminers: ApiExaminer[] = useMemo(() => {
    const map = new Map<number, ApiExaminer>();
    (teamQuery.data?.data.members ?? [])
      .filter(m =>
        m.role.key === "optician" ||
        m.role.name.includes("أخصائي") ||
        m.role.name.includes("اخصائي"))
      .forEach(m => map.set(m.id, { id: m.id, name: m.name }));
    (dayQuery.data?.data?.examiners ?? [])
      .forEach(e => { if (!map.has(e.id)) map.set(e.id, { id: e.id, name: e.name }); });
    return [...map.values()];
  }, [teamQuery.data, dayQuery.data]);

  const apiAppts: Appointment[] = useMemo(() => {
    const cols = dayQuery.data?.data?.examiners ?? [];
    return cols.flatMap(e => e.appointments.map(mapApiAppt));
  }, [dayQuery.data]);

  const appts: Appointment[] = useMemo(() => {
    const apiIds    = new Set(apiAppts.map(a => a.id));
    const localOnly = localAppts.filter(a => !apiIds.has(a.id) && a.date === selectedDay);
    return [...apiAppts, ...localOnly].map(a =>
      statusOverrides[a.id] ? { ...a, status: statusOverrides[a.id] } : a
    );
  }, [apiAppts, localAppts, selectedDay, statusOverrides]);

  const listAppts = useMemo(() => {
    const q = search.trim();
    return appts
      .filter(a =>
        (doctorFilter === "all" || a.doctorId === doctorFilter) &&
        (!q || a.customer.includes(q) || a.phone.includes(q))
      )
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  }, [appts, doctorFilter, search]);

  function handleNewSave(newAppt: Appointment) {
    setLocalAppts(prev => [...prev, newAppt]);
    if (newAppt.date === selectedDay) dayQuery.refetch();
    else setSelectedDay(newAppt.date);
  }

  function clearOverride(id: string) {
    setStatusOverrides(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleStatusChange(id: string, status: ApptStatus) {
    setLocalAppts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    setActiveAppt(prev => prev?.id === id ? { ...prev, status } : prev);

    const numId = parseInt(id);
    if (isNaN(numId)) return;

    setStatusOverrides(prev => ({ ...prev, [id]: status }));
    const apiStatus = status === "in-progress" ? "in_progress" : status;
    updateAppt.mutate(
      { id: numId, payload: { status: apiStatus } },
      {
        onSuccess: async () => { await dayQuery.refetch(); clearOverride(id); },
        onError:   () => clearOverride(id), 
      }
    );
  }

  function handleApptClick(appt: Appointment) {
    // Mark as viewed if it's new
    if (appt.isNew && !appt.viewedAt) {
      const viewedAppt = { ...appt, viewedAt: new Date().toISOString() };
      setLocalAppts(prev => prev.map(a => a.id === appt.id ? viewedAppt : a));
      setActiveAppt(viewedAppt);
    } else {
      setActiveAppt(appt);
    }
  }

  const dayLabel = selectedDay === todayLocalISO() ? "اليوم" : selectedDay;

  if (dayQuery.isLoading || teamQuery.isLoading) {
    return <AppointmentsLoadingSkeleton />;
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">

      <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">مواعيد الفحص</h1>
            <p className="text-sm text-slate-400 mt-1">إدارة وتتبع مواعيد فحص النظر</p>
          </div>
          <div className="flex items-center gap-2">
            <div ref={calAnchorRef} className="relative">
              <button
                onClick={() => setShowCal(v => !v)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <CalendarDays className="h-4 w-4 text-slate-400" />
                {dayLabel}
              </button>
              {showCal && (
                <CalendarPicker
                  selected={selectedDay}
                  hasAppts={d => d === selectedDay && appts.length > 0}
                  onChange={setSelectedDay}
                  onClose={() => setShowCal(false)}
                  anchorRef={calAnchorRef}
                />
              )}
            </div>
            <button
              onClick={() => { setNewDefaults({ date: selectedDay }); setShowNew(true); }}
              className="flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95 shadow-sm"
            >
              <Plus className="h-4 w-4" />موعد جديد
            </button>
          </div>
        </div>
      </div>

      <StatsCards appointments={appts} />

      <div className="rounded-2xl bg-white px-5 py-4 mb-5 flex flex-wrap items-center gap-3" style={{ boxShadow: SHADOW }}>
        <SearchBox value={search} onChange={setSearch} />
        <DoctorPills active={doctorFilter} onChange={setDoctorFilter} examiners={knownExaminers} />
      </div>

      {dayQuery.isError && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 mb-5 text-sm text-red-600">
          <button onClick={() => dayQuery.refetch()} className="font-bold underline cursor-pointer">إعادة المحاولة</button>
          <span className="flex items-center gap-2">
            تعذّر تحميل المواعيد
            <AlertCircle className="h-4 w-4 text-red-400" />
          </span>
        </div>
      )}

      <ListView appts={listAppts} examiners={knownExaminers} onAppt={handleApptClick} />

      {showNew && (
        <NewApptModal
          defaultDate={newDefaults.date}
          defaultTime={newDefaults.time}
          examiners={knownExaminers}
          branchId={branchId}
          onClose={() => setShowNew(false)}
          onSave={handleNewSave}
        />
      )}
      {activeAppt && (
        <ApptDetailModal
          appt={activeAppt}
          examiners={knownExaminers}
          onClose={() => setActiveAppt(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
