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
  const [name,   setName]   = useState("");
  const [phone,  setPhone]  = useState("");
  const [title,  setTitle]  = useState("");
  const [empNum, setEmpNum] = useState("");
  const [email,  setEmail]  = useState("");
  const [idNum,  setIdNum]  = useState("");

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

  // ── Save ───────────────────────────────────────────────────────────────────
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSave() {
    if (!roleId) { setErrorMsg("اختر دوراً للموظف"); return; }
    if (!name.trim()) { setErrorMsg("أدخل اسم الموظف"); return; }
    if (!phone.trim()) { setErrorMsg("أدخل رقم الجوال"); return; }
    if (!password.trim()) { setErrorMsg("أدخل كلمة المرور"); return; }
    if (password !== confirm) { setErrorMsg("كلمة المرور غير متطابقة"); return; }

    setErrorMsg(null);

    createMember.mutate(
      {
        name:                 name.trim(),
        phone:                phone.trim(),
        password,
        password_confirmation: confirm,
        role_id:              roleId,
        email:                email.trim() || undefined,
        title:                title.trim() || undefined,
        employee_no:          empNum.trim() || undefined,
        national_id:          idNum.trim() || undefined,
        branch_scope:          branchMode === "all" ? "all" : "specific",
        branch_ids:           branchMode === "specific" ? selectedBranchIds : undefined,
        default_branch_id:    defaultBranchId ?? undefined,
        must_change_password: forceChange,
        is_active:            active,
        login_hours:          hoursLimit === "بدون قيود" ? null : hoursLimit,
      },
      {
        onSuccess: () => navigate("/admin/employees"),
        onError: (err) => setErrorMsg(err instanceof Error ? err.message : "حدث خطأ"),
      }
    );
  }

  const isOptician = roleName.includes("أخصائي") || roleName.includes("اخصائي");

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
          <button onClick={() => navigate("/admin/employees")} className="hover:text-indigo-600 transition cursor-pointer">الموظفون</button>
          <span>/</span>
          <span className="text-slate-600">إضافة موظف</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">إضافة موظف</h1>
        <p className="text-sm text-slate-400 mt-1">الموظف يدخل بجواله وكلمة المرور التي تحددها هنا.</p>
      </div>

      <div className="space-y-5">
        <PersonalSection
          name={name} setName={setName}
          phone={phone} setPhone={setPhone}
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
        <RoleSection
          roleId={roleId}
          roleName={roleName}
          setRoleId={handleRoleChange}
        />
        <BranchesSection
          branchMode={branchMode} setBranchMode={setBranchMode}
          selectedBranchIds={selectedBranchIds} toggleBranchId={toggleBranchId}
          defaultBranchId={defaultBranchId} setDefaultBranchId={setDefaultBranchId}
        />
        <ExceptionsSection
          exceptions={exceptions} setExceptions={setExceptions}
          newPerm={newPerm} setNewPerm={setNewPerm}
          newAction={newAction} setNewAction={setNewAction}
        />
        {isOptician && (
          <ScheduleSection schedule={schedule} onChange={updateScheduleRow} />
        )}
        <StatusSection
          active={active} setActive={setActive}
          hoursLimit={hoursLimit} setHoursLimit={setHoursLimit}
        />

        {/* Footer */}
        <div className="rounded-2xl bg-white px-6 py-4 flex items-center justify-between" style={{ boxShadow: SHADOW }}>
          <button
            onClick={() => navigate("/admin/employees")}
            className="text-sm text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            إلغاء
          </button>

          <div className="flex items-center gap-3">
            {errorMsg && (
              <div className="flex items-center gap-1.5 text-sm text-red-500">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMsg}
              </div>
            )}
            <button
              onClick={handleSave}
              disabled={createMember.isPending}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95 disabled:opacity-60"
            >
              {createMember.isPending
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Check className="h-4 w-4" />
              }
              حفظ الموظف
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
