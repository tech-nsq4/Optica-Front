import { useState } from "react";
import { X, Info, ChevronDown, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { TeamMember, TeamRole } from "@/super-admin/services/team.service";
import { roleLabelFromRole, roleLabelFromMember } from "./teamData";

const INPUT =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 read-only:bg-slate-50 read-only:text-slate-400";

interface Props {
  onClose: () => void;
  roles: TeamRole[];
  onInvite: (body: { name: string; email: string; role: string }) => void;
  inviting?: boolean;
  member?: TeamMember | null;
  onUpdate?: (body: { name: string; role: string }) => void;
  updating?: boolean;
  error?: string | null;
}

export function AddMemberModal({
  onClose,
  roles,
  onInvite,
  inviting,
  member,
  onUpdate,
  updating,
  error,
}: Props) {
  const isEdit = !!member;

  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [role, setRole] = useState(member?.role ?? roles.find((r) => !r.protected)?.key ?? "");

  // Include the member's current role when it is protected so it shows in the list
  const selectableRoles: TeamRole[] =
    isEdit && member && !roles.some((r) => r.key === member.role)
      ? [{ key: member.role, label: member.role_label, protected: true }, ...roles]
      : roles;

  const listed = isEdit ? selectableRoles : roles.filter((r) => !r.protected);
  const busy = isEdit ? updating : inviting;
  const canSubmit = !busy && !!name.trim() && !!role && (isEdit || !!email.trim());

  const submit = () => {
    if (!canSubmit) return;
    if (isEdit) onUpdate?.({ name: name.trim(), role });
    else onInvite({ name: name.trim(), email: email.trim(), role });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />

      <div
        dir="rtl"
        className="relative w-full max-w-md rounded-2xl bg-white ring-1 ring-slate-100"
        style={{ boxShadow: "rgba(53, 55, 81, 0.18) 0px 24px 60px -12px" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-800">
            {isEdit ? `تعديل: ${member!.name}` : "إضافة عضو للفريق"}
          </h3>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500">
                الاسم <span className="text-red-400">*</span>
              </label>
              <input dir="rtl" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500">
                بريد العمل {!isEdit && <span className="text-red-400">*</span>}
              </label>
              <input
                dir="ltr"
                type="email"
                placeholder="name@nasaq.sa"
                value={email}
                readOnly={isEdit}
                onChange={(e) => setEmail(e.target.value)}
                className={INPUT}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500">الدور</label>
            <div className="relative">
              <select
                dir="rtl"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={cn(INPUT, "cursor-pointer appearance-none pl-9")}
              >
                {listed.map((r) => (
                  <option key={r.key} value={r.key}>
                    {roleLabelFromRole(r)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            {isEdit && member && (
              <p className="text-[11px] text-slate-400">الدور الحالي: {roleLabelFromMember(member)}</p>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-500">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          {!isEdit && (
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500 ring-1 ring-slate-100">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
              يصله بريد لتعيين كلمة المرور وتفعيل التحقق الثنائي، ولا يدخل قبل تفعيله.
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "حفظ" : "إضافة"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}