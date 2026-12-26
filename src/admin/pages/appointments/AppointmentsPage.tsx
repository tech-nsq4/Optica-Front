import { useState, useMemo, useRef } from "react";
import { Plus, CalendarDays, AlertCircle, CalendarClock, Clock, CircleCheck, Users } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useAppStore } from "@/shared/store/useAppStore";
import type { Appointment, ApptStatus } from "./types";
import { ListView } from "./components/list/ListView";
import { DoctorPills } from "./components/filters/DoctorPills";
import { SearchBox } from "./components/filters/SearchBox";
import { CalendarPicker } from "./components/filters/CalendarPicker";
import { NewApptModal } from "./components/modals/new-appt";
import { ApptDetailModal } from "./components/modals/appt-detail";
import { AppointmentsLoadingSkeleton } from "./components/list/AppointmentsLoadingSkeleton";
import { useAppointmentsDay, useUpdateAppointment } from "@/admin/hooks/useAppointments";
import { useTeam } from "@/admin/hooks/useTeam";
import type { ApiExaminer } from "@/admin/services/appointments.service";
import { mapApiAppt } from "./utils/mapApiAppt";
import { todayLocalISO } from "./utils/dates";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .appts-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 10px 40px rgb(49 46 129 / 0.10) !important;
  }
  .appts-page button:not(:disabled), .appts-page select { cursor: pointer; }
`;

// راجع هذه القيم مع ApptStatus في types
const BOOKED = ["booked", "scheduled", "pending", "confirmed"];
const COMPLETED = ["done", "completed"];

function StatsCards({ appointments }: { appointments: Appointment[] }) {
  const count = (statuses: string[]) => appointments.filter((a) => statuses.includes(String(a.status))).length;

  const stats = [
    { label: "إجمالي المواعيد", value: appointments.length, icon: CalendarDays, color: "from-indigo-500 to-indigo-800" },
    { label: "محجوز", value: count(BOOKED), icon: Clock, color: "from-amber-500 to-orange-600" },
    { label: "مكتمل", value: count(COMPLETED), icon: CircleCheck, color: "from-emerald-500 to-teal-700" },
    { label: "العملاء", value: new Set(appointments.map((a) => a.phone || a.customer)).size, icon: Users, color: "from-violet-500 to-purple-800" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div
          key={label}
          className={cn(
            "relative min-h-36 overflow-hidden rounded-3xl bg-gradient-to-bl p-5 text-right text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl",
            color,
          )}
        >
          <Icon className="absolute -bottom-5 -left-4 h-28 w-28 text-white/15" aria-hidden />
          <div className="relative">
            <p className="text-sm font-semibold text-white/90">{label}</p>
            <p className="mt-3 text-5xl font-extrabold leading-none tabular-nums">{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AppointmentsPage() {
  const branchSession = useAppStore(s => s.branchSession);
  const adminUser     = useAppStore(s => s.adminUser);
  // استخدم working_branch لو موجود، وإلا default_branch_id
  const branchId = branchSession?.working_branch?.id ?? adminUser?.default_branch_id ?? 1;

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
    // أضف المستخدم الحالي لو كان أخصائي
    if (adminUser && (
      adminUser.role?.key === "optometrist" ||
      adminUser.role?.key === "optician" ||
      adminUser.role?.name?.includes("أخصائي") ||
      adminUser.role?.name?.includes("اخصائي")
    )) {
      map.set(adminUser.id, { id: adminUser.id, name: adminUser.name });
    }
    (teamQuery.data?.data.members ?? [])
      .filter(m =>
        m.role.key === "optician" ||
        m.role.key === "optometrist" ||
        m.role.name.includes("أخصائي") ||
        m.role.name.includes("اخصائي"))
      .forEach(m => map.set(m.id, { id: m.id, name: m.name }));
    (dayQuery.data?.data?.examiners ?? [])
      .forEach(e => { if (!map.has(e.id)) map.set(e.id, { id: e.id, name: e.name }); });
    return [...map.values()];
  }, [teamQuery.data, dayQuery.data, adminUser]);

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
    <div className="appts-page min-h-full w-full bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <div className="space-y-5">
        {/* الخلفية وحدها مقصوصة حتى يظهر التقويم كاملاً */}
        <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-6 py-9 text-white sm:px-9">
          <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950">
            <div className="absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
            <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
          </div>
          <div className="relative flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <CalendarClock className="h-8 w-8" aria-hidden />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold">مواعيد الفحص</h1>
              <p className="mt-2 text-sm text-indigo-200">إدارة وتتبع مواعيد فحص النظر</p>
            </div>
          </div>
          <div className="relative flex items-center gap-2">
            <div ref={calAnchorRef} className="relative text-slate-800">
              <button
                type="button"
                onClick={() => setShowCal(v => !v)}
                className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <CalendarDays className="h-4 w-4" />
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
              type="button"
              onClick={() => { setNewDefaults({ date: selectedDay }); setShowNew(true); }}
              className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4" />موعد جديد
            </button>
          </div>
        </header>

        <StatsCards appointments={appts} />

        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_10px_40px_rgba(49,46,129,0.10)]">
          <SearchBox value={search} onChange={setSearch} />
          <DoctorPills active={doctorFilter} onChange={setDoctorFilter} examiners={knownExaminers} />
        </div>

        {dayQuery.isError && (
          <div role="alert" className="flex items-center justify-between gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              تعذّر تحميل المواعيد
            </span>
            <button type="button" onClick={() => dayQuery.refetch()} className="font-bold underline">إعادة المحاولة</button>
          </div>
        )}

        <ListView appts={listAppts} examiners={knownExaminers} onAppt={handleApptClick} />
      </div>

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