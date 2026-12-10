import { useState } from "react";
import { Eye, EyeOff, RefreshCw, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { EmpSectionCard } from "./shared/EmpSectionCard";

interface Props {
  password: string;
  setPassword: (v: string) => void;
  confirm: string;
  setConfirm: (v: string) => void;
  forceChange: boolean;
  setForceChange: (v: boolean) => void;
  sendSms: boolean;
  setSendSms: (v: boolean) => void;
}

export function PasswordSection({
  password,
  setPassword,
  confirm,
  setConfirm,
  forceChange,
  setForceChange,
  sendSms,
  setSendSms,
}: Props) {
  const [showPass, setShowPass] = useState(false);

  function generate() {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$";
    setPassword(
      Array.from(
        { length: 10 },
        () => chars[Math.floor(Math.random() * chars.length)],
      ).join(""),
    );
  }

  return (
    <EmpSectionCard
      title="بيانات الدخول"
      hint="سلّم كلمة المرور يداً بيد، أو أرسلها له برسالة نصية."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500 text-right">
              كلمة المرور <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm text-slate-700 outline-none focus:border-indigo-400 transition text-left"
                  dir="ltr"
                />
                <button
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <button
                onClick={generate}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                توليد
              </button>
            </div>
          </div>
          {/* Confirm */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500 text-right">
              تأكيد كلمة المرور <span className="text-red-500">*</span>
            </label>
            <input
              type={showPass ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={cn(
                "w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition text-left bg-white",
                confirm && confirm !== password
                  ? "border-red-300 focus:border-red-400"
                  : "border-slate-200 focus:border-indigo-400",
              )}
              dir="ltr"
            />
          </div>
        </div>
        <p className="text-[11px] text-slate-400 text-right">
          8 أحرف على الأقل، وتحتوي رقماً
        </p>
        <div className="space-y-2">
          {[
            {
              label: "يُطلب من الموظف تغيير كلمة المرور عند أول دخول",
              value: forceChange,
              toggle: () => setForceChange(!forceChange),
            },
            {
              label: "إرسال الجوال وكلمة المرور ورابط الدخول برسالة نصية",
              value: sendSms,
              toggle: () => setSendSms(!sendSms),
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div
                onClick={item.toggle}
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition cursor-pointer",
                  item.value
                    ? "bg-indigo-600 border-indigo-600"
                    : "border-slate-300 bg-white",
                )}
              >
                {item.value && <Check className="h-2.5 w-2.5 text-white" />}
              </div>
              <span className="text-sm text-slate-700">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </EmpSectionCard>
  );
}
