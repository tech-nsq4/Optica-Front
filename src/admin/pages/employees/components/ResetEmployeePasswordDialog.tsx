import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useResetPassword } from "@/admin/hooks/useTeam";
import type { TeamMember } from "@/admin/services/team.service";

export function ResetEmployeePasswordDialog({ employee, onClose }: { employee: TeamMember; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const resetPassword = useResetPassword();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) return;
    resetPassword.mutate(
      { id: employee.id, payload: { password } },
      {
        onSuccess: () => { toast.success("تم تغيير كلمة مرور الموظف"); onClose(); },
        onError: (error) => toast.error(error.message || "تعذر تغيير كلمة المرور"),
      },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !resetPassword.isPending) onClose(); }}>
      <form onSubmit={submit} dir="rtl" className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-2xl">
        <header className="flex items-center justify-between">
          <button type="button" onClick={onClose} disabled={resetPassword.isPending} className="rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="إغلاق"><X className="h-4 w-4" /></button>
          <div className="flex items-center gap-3"><span className="rounded-xl bg-indigo-50 p-2 text-indigo-700"><KeyRound className="h-5 w-5" /></span><div><h2 className="font-bold text-slate-900">إعادة تعيين كلمة المرور</h2><p className="text-xs text-slate-500">{employee.name}</p></div></div>
        </header>
        <label className="block text-sm font-semibold text-slate-700">كلمة المرور الجديدة
          <input autoFocus required type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        </label>
        {resetPassword.error && <p role="alert" className="text-sm text-rose-600">{resetPassword.error.message}</p>}
        <footer className="flex justify-start gap-2 border-t border-slate-100 pt-4">
          <button disabled={resetPassword.isPending || !password.trim()} className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{resetPassword.isPending && <Loader2 className="h-4 w-4 animate-spin" />}حفظ كلمة المرور</button>
          <button type="button" disabled={resetPassword.isPending} onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">إلغاء</button>
        </footer>
      </form>
    </div>
  );
}
