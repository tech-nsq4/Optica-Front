import { useState } from "react";
import { X, Info, ChevronDown, Loader2, AlertCircle } from "lucide-react";
import type { TeamMember, TeamRole } from "@/super-admin/services/team.service";
import { roleLabelFromRole, roleLabelFromMember } from "./teamData";

interface Props {
  onClose: () => void;
  roles: TeamRole[];
  /** In add (invite) mode */
  onInvite: (body: { name: string; email: string; role: string }) => void;
  inviting?: boolean;
  /** In edit mode: pass the member being edited */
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
  const [role, setRole] = useState(member?.role ?? "");

  // أضف دور العضو الحالي لو كان محمي (مالك المنصة) عشان يظهر في القائمة
  const selectableRoles: TeamRole[] =
    isEdit && member && !roles.some((r) => r.key === member.role)
      ? [{ key: member.role, label: member.role_label, protected: true }, ...roles]
      : roles;

  const busy = isEdit ? updating : inviting;

  const submit = () => {
    if (!name.trim() || !role || busy) return;
    if (isEdit) {
      onUpdate?.({ name: name.trim(), role });
    } else {
      if (!email.trim()) return;
      onInvite({ name: name.trim(), email: email.trim(), role });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-md rounded-2xl bg-white text-right"
        dir="rtl"
        style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-right text-base font-bold text-slate-800">
            {isEdit ? `تعديل: ${member!.name}` : "إضافة عضو للفريق"}
          </h3>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-right text-xs font-medium text-slate-500">
                الاسم <span className="text-red-400">*</span>
              </label>
              <input
                dir="rtl"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-right text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-right text-xs font-medium text-slate-500">
                بريد العمل {!isEdit && <span className="text-red-400">*</span>}
              </label>
              <input
                dir="ltr"
                placeholder="name@nasaq.sa"
                value={email}
                readOnly={isEdit}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded-lg border border-slate-200 px-3 py-2.5 text-right text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 ${
                  isEdit ? "bg-slate-50 text-slate-400" : ""
                }`}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-right text-xs font-medium text-slate-500">الدور</label>
            <div className="relative">
              <select
                dir="rtl"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-right text-sm outline-none transition focus:border-indigo-400"
              >
                {!isEdit &&
                  roles
                    .filter((r) => !r.protected)
                    .map((r) => (
                      <option key={r.key} value={r.key}>
                        {roleLabelFromRole(r)}
                      </option>
                    ))}
                {isEdit &&
                  selectableRoles.map((r) => (
                    <option key={r.key} value={r.key}>
                      {roleLabelFromRole(r)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
            {isEdit && member && (
              <p className="text-right text-[11px] text-slate-400">
                الدور الحالي: {roleLabelFromMember(member)}
              </p>
            )}
          </div>

          {error && (
            <div className="flex items-start justify-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-right text-xs text-red-500">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          {!isEdit && (
            <div className="flex items-start justify-start gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-right text-xs text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
              يصله بريد لتعيين كلمة المرور وتفعيل التحقق الثنائي، ولا يدخل قبل تفعيله.
            </div>
          )}
        </div>
        <div className="flex items-center justify-start gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy || !name.trim() || !role || (!isEdit && !email.trim())}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-40"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEdit ? "حفظ" : "إضافة"}
          </button>
        </div>
      </div>
    </div>
  );
}