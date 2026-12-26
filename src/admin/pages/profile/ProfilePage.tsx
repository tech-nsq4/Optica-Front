import { useState } from "react";
import {
  User, Phone, Mail, Briefcase, Hash, Shield,
  KeyRound, Loader2, Check, Eye, EyeOff, AlertCircle,
} from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { adminAuthService } from "@/admin/services/auth.service";
import { ApiError } from "@/shared/services/api";
import { cn } from "@/shared/lib/utils";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 4px 16px -4px rgb(0 0 0 / .08)";

function InfoRow({ icon: Icon, label, value }: {
  icon: React.ElementType; label: string; value: string | null | undefined;
}) {
  return (
    <div className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 text-right">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-semibold text-slate-800 truncate">
          {value || <span className="text-slate-300 font-normal">غير محدد</span>}
        </p>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const adminUser = useAppStore(s => s.adminUser);

  // ── تغيير كلمة المرور ────────────────────────────────────────────────────
  const [current,  setCurrent]  = useState("");
  const [newPass,  setNewPass]  = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showCur,  setShowCur]  = useState(false);
  const [showNew,  setShowNew]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState("");

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!current) return setError("أدخل كلمة المرور الحالية");
    if (newPass.length < 8) return setError("كلمة المرور الجديدة 8 أحرف على الأقل");
    if (!/\d/.test(newPass)) return setError("كلمة المرور الجديدة يجب أن تحتوي على رقم");
    if (newPass !== confirm) return setError("كلمة المرور غير متطابقة");

    setLoading(true);
    try {
      await adminAuthService.resetPassword({
        reset_token: current,          // الـ endpoint يقبل current_password
        password: newPass,
        password_confirmation: confirm,
      });
      setSuccess(true);
      setCurrent(""); setNewPass(""); setConfirm("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || "فشل تغيير كلمة المرور");
      } else {
        setError("حدث خطأ غير متوقع");
      }
    } finally {
      setLoading(false);
    }
  }

  const initials = adminUser?.name?.trim().charAt(0).toUpperCase() ?? "U";
  const branches = adminUser?.all_branches
    ? "كل الفروع"
    : "فروع محددة";

  return (
    <div className="p-6 w-full  mx-auto" dir="rtl">

      {/* ── Header ── */}
      <div className="rounded-2xl bg-white px-6 py-6 mb-5 flex items-center gap-5" style={{ boxShadow: SHADOW }}>
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-3xl font-extrabold text-white shadow-lg shadow-indigo-200">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold text-slate-800">{adminUser?.name}</h1>
          <p className="text-sm text-slate-400 mt-0.5">{adminUser?.title || "موظف"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
              <Shield className="h-3 w-3" />
              {adminUser?.role?.name || "—"}
            </span>
            <span className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
              adminUser?.is_active
                ? "bg-emerald-50 text-emerald-600"
                : "bg-slate-100 text-slate-500"
            )}>
              <span className={cn("h-1.5 w-1.5 rounded-full", adminUser?.is_active ? "bg-emerald-500" : "bg-slate-400")} />
              {adminUser?.is_active ? "نشط" : "موقوف"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">

        {/* ── البيانات الشخصية ── */}
        <div className="rounded-2xl bg-white px-6 py-5" style={{ boxShadow: SHADOW }}>
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-indigo-500" />
            البيانات الشخصية
          </h2>
          <InfoRow icon={Phone}    label="رقم الجوال"       value={adminUser?.phone} />
          <InfoRow icon={User}     label="اسم المستخدم"     value={adminUser?.username} />
          <InfoRow icon={Mail}     label="البريد الإلكتروني" value={adminUser?.email} />
          <InfoRow icon={Briefcase} label="المسمى الوظيفي"  value={adminUser?.title} />
          <InfoRow icon={Hash}     label="الرقم الوظيفي"    value={adminUser?.employee_no} />
          <InfoRow icon={Shield}   label="نطاق الفروع"      value={branches} />
        </div>

        {/* ── تغيير كلمة المرور ── */}
        <div className="rounded-2xl bg-white px-6 py-5" style={{ boxShadow: SHADOW }}>
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-500" />
            تغيير كلمة المرور
          </h2>

          {success && (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <Check className="h-4 w-4 shrink-0" />
              تم تغيير كلمة المرور بنجاح
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-3">
            {/* كلمة المرور الحالية */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">كلمة المرور الحالية</label>
              <div className="relative">
                <input
                  type={showCur ? "text" : "password"}
                  value={current}
                  onChange={e => setCurrent(e.target.value)}
                  dir="ltr"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition pr-10"
                />
                <button type="button" onClick={() => setShowCur(v => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                  {showCur ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* كلمة المرور الجديدة */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">كلمة المرور الجديدة</label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                  dir="ltr"
                  placeholder="8 أحرف على الأقل + رقم"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition pr-10"
                />
                <button type="button" onClick={() => setShowNew(v => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* تأكيد كلمة المرور */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">تأكيد كلمة المرور</label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                dir="ltr"
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60"
            >
              {loading
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <KeyRound className="h-4 w-4" />
              }
              تغيير كلمة المرور
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
