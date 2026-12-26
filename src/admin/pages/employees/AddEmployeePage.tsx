import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { SHADOW } from "./employeesData";
import { PersonalSection }    from "./components/PersonalSection";
import { PasswordSection }    from "./components/PasswordSection";
import { RoleSection }        from "./components/RoleSection";
import { BranchesSection }    from "./components/BranchesSection";
import { ExceptionsSection, type Exception } from "./components/ExceptionsSection";
import { StatusSection }      from "./components/StatusSection";
import { ScheduleSection, DEFAULT_SCHEDULE, type ScheduleRow } from "./components/ScheduleSection";
import { useCreateMember } from "@/admin/hooks/useTeam";
import type { DayOfWeekNum } from "@/admin/services/staffSchedules.service";

export function AddEmployeePage() {
  const navigate = useNavigate();
  const createMember = useCreateMember();

  // Personal
  const [name,     setName]     = useState("");
  const [phone,    setPhone]    = useState("");
  const [username, setUsername] = useState("");
  const [title,    setTitle]    = useState("");
  const [empNum,   setEmpNum]   = useState("");
  const [email,    setEmail]    = useState("");
  const [idNum,    setIdNum]    = useState("");

  // Password
  const [password,    setPassword]    = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [forceChange, setForceChange] = useState(true);
  const [sendSms,     setSendSms]     = useState(false);

  // Role
  const [roleId,   setRoleId]   = useState<number | null>(null);
  const [roleName, setRoleName] = useState("");

  function handleRoleChange(id: number, name: string) {
    setRoleId(id);
    setRoleName(name);
  }

  // Branches
  const [branchMode,        setBranchMode]        = useState<"specific" | "all">("specific");
  const [selectedBranchIds, setSelectedBranchIds] = useState<number[]>([]);
  const [defaultBranchId,   setDefaultBranchId]   = useState<number | null>(null);
  const [isSystemAdmin,     setIsSystemAdmin]     = useState(false);
  const [commissionRate,    setCommissionRate]    = useState("");
  const [salary,            setSalary]            = useState("");

  function toggleBranchId(id: number) {
    setSelectedBranchIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      if (defaultBranchId === id && !next.includes(id)) setDefaultBranchId(next[0] ?? null);
      if (next.length === 1) setDefaultBranchId(next[0]);
      return next;
    });
  }

  // Exceptions
  const [exceptions, setExceptions] = useState<Exception[]>([]);
  const [newPerm,    setNewPerm]    = useState("");
  const [newAction,  setNewAction]  = useState("مسموح");

  const [schedule, setSchedule] = useState<ScheduleRow[]>(DEFAULT_SCHEDULE);

  function updateScheduleRow(day: DayOfWeekNum, patch: Partial<Omit<ScheduleRow, "day" | "label">>) {
    setSchedule(prev => prev.map(r => r.day === day ? { ...r, ...patch } : r));
  }

  // Status
  const [active,     setActive]     = useState(true);
  const [hoursLimit, setHoursLimit] = useState("بدون قيود");

  // -- Save -------------------------------------------------------------------
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSave() {
    if (!roleId) { setErrorMsg("اختار الدور الوظيفي"); return; }
    if (!name.trim()) { setErrorMsg("اكتب اسم الموظف"); return; }
    if (!phone.trim()) { setErrorMsg("اكتب رقم الجوال"); return; }
    if (!password.trim()) { setErrorMsg("اكتب كلمة المرور"); return; }
    if (password !== confirm) { setErrorMsg("كلمتا المرور غير متطابقتين"); return; }

    const rate = commissionRate.trim() ? parseFloat(commissionRate) : null;
    if (rate !== null && (isNaN(rate) || rate < 0 || rate > 100)) {
      setErrorMsg("نسبة العمولة لازم تكون رقم بين 0 و 100");
      return;
    }
    const salaryHalalas = salary.trim() ? Math.round(Number(salary) * 100) : undefined;
    if (salary.trim() && (!Number.isFinite(salaryHalalas) || salaryHalalas! < 0)) {
      setErrorMsg("اكتب راتبًا شهريًا صحيحًا");
      return;
    }

    if (branchMode === "specific" && selectedBranchIds.length === 0) {
      setErrorMsg("اختار فرع واحد على الأقل");
      return;
    }

    setErrorMsg(null);

    createMember.mutate(
      {
        name:                  name.trim(),
        phone:                 phone.trim(),
        password,
        password_confirmation: confirm,
        role_id:               roleId,
        username:              username.trim() || undefined,
        email:                 email.trim() || undefined,
        title:                 title.trim() || undefined,
        employee_no:           empNum.trim() || undefined,
        national_id:           idNum.trim() || undefined,
        all_branches:          branchMode === "all",
        branch_scope:          branchMode === "all" ? "all" : "some",
        branch_ids:            branchMode === "specific" ? selectedBranchIds : undefined,
        default_branch_id:     branchMode === "specific" ? defaultBranchId ?? undefined : undefined,
        is_system_admin:       branchMode === "specific" ? isSystemAdmin : undefined,
        commission_rate:       rate,
        ...(salaryHalalas !== undefined ? { salary: salaryHalalas } : {}),
        must_change_password:  forceChange,
        is_active:             active,
        login_hours:           hoursLimit === "بدون قيود" ? null : hoursLimit,
        overrides:             exceptions.filter(e => e.perm.trim()).map(e => ({
          permission: e.perm.trim(),
          effect:     e.action === "مسموح" ? "allow" : "deny",
        })),
      },
      {
        onSuccess: () => navigate("/employees"),
        onError:   (err) => {
          const errors = (err as Error & { errors?: Record<string, string[]> }).errors;
          setErrorMsg(Object.values(errors ?? {})[0]?.[0] ?? err.message ?? "حدث خطأ");
        },
      }
    );
  }

  const isOptician = /أخصائي|اخصائي|اخصائى|بصريات/.test(roleName);

  const groups = [
    { id: "account",  title: "البيانات والدخول",   hint: "بيانات الموظف وكلمة المرور" },
    { id: "work",     title: "الوظيفة والفروع",    hint: "الدور والفروع والعمولة" },
    { id: "access",   title: "الصلاحيات والدوام",  hint: "الاستثناءات وحالة الحساب" },
  ];

  const summary = [
    ["الاسم", name.trim() || "—"],
    ["الدور", roleName || "—"],
    ["الفروع", branchMode === "all" ? "كل الفروع" : String(selectedBranchIds.length)],
    ["العمولة", commissionRate.trim() ? `${commissionRate}%` : "—"],
  ];

  function heading(index: number) {
    return (
      <div className="border-r-4 border-indigo-600 pr-3">
        <h2 className="text-lg font-bold text-slate-800">{groups[index].title}</h2>
        <p className="text-sm text-slate-500">{groups[index].hint}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full  p-4 sm:p-6" dir="rtl">
      <header className="mb-6">
        <button onClick={() => navigate("/employees")} className="mb-2 cursor-pointer text-sm text-slate-500 hover:text-indigo-600">
          الرجوع للموظفين
        </button>
        <h1 className="text-2xl font-bold text-slate-800">إضافة موظف</h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden space-y-4 self-start lg:sticky lg:top-6 lg:block">
          <nav className="rounded-2xl bg-white p-2" style={{ boxShadow: SHADOW }}>
            {groups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => document.getElementById(g.id)?.scrollIntoView({ behavior: "smooth" })}
                className="block w-full cursor-pointer rounded-xl px-3 py-2.5 text-right text-sm font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {g.title}
              </button>
            ))}
          </nav>
          <dl className="space-y-3 rounded-2xl bg-white p-4" style={{ boxShadow: SHADOW }}>
            {summary.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 text-sm">
                <dt className="text-slate-400">{label}</dt>
                <dd className="truncate font-semibold text-slate-700">{value}</dd>
              </div>
            ))}
          </dl>
        </aside>

        <main className="min-w-0 space-y-10">
          <section id="account" className="scroll-mt-6 space-y-4">
            {heading(0)}
            <PersonalSection
              name={name} setName={setName}
              phone={phone} setPhone={setPhone}
              username={username} setUsername={setUsername}
              title={title} setTitle={setTitle}
              empNum={empNum} setEmpNum={setEmpNum}
              email={email} setEmail={setEmail}
              idNum={idNum} setIdNum={setIdNum}
            />
            <PasswordSection
              password={password} setPassword={setPassword}
              confirm={confirm} setConfirm={setConfirm}
              forceChange={forceChange} setForceChange={setForceChange}
              sendSms={sendSms} setSendSms={setSendSms}
            />
          </section>

          <section id="work" className="scroll-mt-6 space-y-4">
            {heading(1)}
            <RoleSection roleId={roleId} roleName={roleName} setRoleId={handleRoleChange} />
            <BranchesSection
              branchMode={branchMode} setBranchMode={setBranchMode}
              selectedBranchIds={selectedBranchIds} toggleBranchId={toggleBranchId}
              defaultBranchId={defaultBranchId} setDefaultBranchId={setDefaultBranchId}
              isSystemAdmin={isSystemAdmin} setIsSystemAdmin={setIsSystemAdmin}
              commissionRate={commissionRate} setCommissionRate={setCommissionRate}
              salary={salary} setSalary={setSalary}
            />
            {isOptician && <ScheduleSection schedule={schedule} onChange={updateScheduleRow} />}
          </section>

          <section id="access" className="scroll-mt-6 space-y-4">
            {heading(2)}
            <ExceptionsSection
              exceptions={exceptions} setExceptions={setExceptions}
              newPerm={newPerm} setNewPerm={setNewPerm}
              newAction={newAction} setNewAction={setNewAction}
            />
            <StatusSection
              active={active} setActive={setActive}
              hoursLimit={hoursLimit} setHoursLimit={setHoursLimit}
            />
          </section>
        </main>
      </div>

      <footer className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3" style={{ boxShadow: SHADOW }}>
        <div role="alert" className="flex items-center gap-1.5 text-sm text-red-600">
          {errorMsg && <><AlertCircle className="h-4 w-4 shrink-0" />{errorMsg}</>}
        </div>
        <div className="mr-auto flex items-center gap-3">
          <button onClick={() => navigate("/employees")} className="cursor-pointer px-3 text-sm text-slate-500 hover:text-slate-700">
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={createMember.isPending}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {createMember.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            حفظ الموظف
          </button>
        </div>
      </footer>
    </div>
  );
}
