import { useState } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SHADOW } from "../employeesData";
import { useUpdateMember } from "@/admin/hooks/useTeam";
import type { TeamMember } from "@/admin/services/team.service";

interface Props {
  employee: TeamMember;
  onClose: () => void;
}

export function EmployeeModal({ employee, onClose }: Props) {
  const [name,  setName]  = useState(employee.name);
  const [title, setTitle] = useState(employee.title ?? "");
  const [email, setEmail] = useState(employee.email ?? "");
  const [salary, setSalary] = useState(employee.salary == null ? "" : (employee.salary / 100).toFixed(2));

  const updateMut = useUpdateMember();
  const errMsg = updateMut.error instanceof Error ? updateMut.error.message : "";

  function handleSave() {
    if (salary.trim() && (!Number.isFinite(Number(salary)) || Number(salary) < 0)) {
      toast.error("اكتب راتبًا شهريًا صحيحًا");
      return;
    }
    updateMut.mutate(
      { id: employee.id, payload: { name, title: title || undefined, email: email || undefined, ...(salary.trim() ? { salary: Math.round(Number(salary) * 100) } : employee.salary != null ? { salary: 0 } : {}) } },
      { onSuccess: onClose }
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6"
        style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-base font-bold text-slate-800">تعديل الموظف</h3>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 text-right">الاسم <span className="text-red-500">*</span></label>
            <input
              type="text" value={name} onChange={e => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition text-right"
            />
          </div>

          <div>
            <label className="mb-1 block text-right text-xs font-medium text-slate-500">الراتب الشهري (ريال)</label>
            <input type="number" min="0" step="0.01" inputMode="decimal" value={salary} onChange={e => setSalary(e.target.value)} dir="ltr" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left text-sm text-slate-700 outline-none transition focus:border-indigo-400" />
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 text-right">المسمى الوظيفي</label>
            <input
              type="text" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="مثال: كاشير أول"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition text-right"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 text-right">البريد الإلكتروني</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              dir="ltr" placeholder="optional@email.com"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition text-left"
            />
          </div>

          {/* Role (read-only) */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 text-right">الدور</label>
            <div className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm text-slate-400 text-right">
              {employee.role.name}
            </div>
          </div>

          {/* Phone (read-only) */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 text-right">الجوال</label>
            <div className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm text-slate-400 text-left" dir="ltr">
              {employee.phone}
            </div>
          </div>
        </div>

        {errMsg && <p className="mt-3 text-xs text-red-500 text-right">{errMsg}</p>}

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={updateMut.isPending || !name.trim()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60"
          >
            {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}
