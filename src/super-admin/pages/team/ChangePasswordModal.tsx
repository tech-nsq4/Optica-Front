import { useState } from "react";
import { X, Eye, EyeOff, Loader2, AlertCircle, KeyRound } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { TeamMember } from "@/super-admin/services/team.service";

const INPUT =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

interface Props {
  member: TeamMember;
  onClose: () => void;
  onSubmit: (body: { password: string; password_confirmation: string; logout_all: boolean }) => void;
  loading?: boolean;
  error?: string | null;
}

export function ChangePasswordModal({ member, onClose, onSubmit, loading, error }: Props) {
  const [password, setPassword]     = useState("");
  const [confirm, setConfirm]       = useState("");
  const [logoutAll, setLogoutAll]   = useState(true);
  const [showPass, setShowPass]     = useState(false);
  const [showConf, setShowConf]     = useState(false);

  const mismatch = confirm.length > 0 && password !== confirm;
  const canSubmit = !loading && password.length >= 8 && password === confirm;

  const submit = () => {
    if (!canSubmit) return;
    onSubmit({ password, password_confirmation: confirm, logout_all: logoutAll });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />

      <div
        dir="rtl"
        className="relative w-full max-w-md rounded-2xl bg-white ring-1 ring-slate-100"
        style={{ boxShadow: "rgba(53, 55, 81, 0.18) 0px 24px 60px -12px" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <KeyRound className="h-4 w-4" />
            </span>
            <h3 className="text-base font-bold text-slate-800">تغيير كلمة المرور</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-xs text-slate-500">
            تغيير كلمة مرور العضو: <span className="font-semibold text-slate-700">{member.name}</span>
          </p>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500">
              كلمة المرور الجديدة <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                dir="ltr"
                type={showPass ? "text" : "password"}
                placeholder="8 أحرف على الأقل"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(INPUT, "pl-10")}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Confirm */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500">
              تأكيد كلمة المرور <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                dir="ltr"
                type={showConf ? "text" : "password"}
                placeholder="أعد كتابة كلمة المرور"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={cn(INPUT, "pl-10", mismatch && "border-red-400 focus:border-red-400 focus:ring-red-50")}
              />
              <button
                type="button"
                onClick={() => setShowConf(v => !v)}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConf ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mismatch && (
              <p className="text-[11px] text-red-500">كلمتا المرور غير متطابقتين</p>
            )}
          </div>

          {/* Logout all */}
          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-100">
            <input
              type="checkbox"
              checked={logoutAll}
              onChange={(e) => setLogoutAll(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-indigo-600"
            />
            <span className="text-xs text-slate-600">تسجيل خروج من كل الأجهزة</span>
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-500">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            حفظ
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
