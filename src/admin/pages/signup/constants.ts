export const FONT = "'Careem', system-ui, sans-serif";

/** Shared input look. Colors live in the tone so they never fight each other. */
export const inputBaseCls =
  "h-12 w-full rounded-xl border px-4 text-[14.5px] text-slate-900 " +
  "placeholder:text-slate-400 outline-none transition " +
  "focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60";

export const inputToneCls = {
  ok: "border-blue-100 bg-blue-50/80 hover:border-blue-200 focus:border-indigo-500 focus:ring-indigo-500/15",
  bad: "border-red-400 bg-red-50/60 hover:border-red-500 focus:border-red-500 focus:ring-red-500/15",
  good: "border-emerald-400 bg-emerald-50/50 hover:border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/15",
} as const;

export const inputCls = `${inputBaseCls} ${inputToneCls.ok}`;

export const STEPS = [
  { key: "account", label: "الحساب" },
  { key: "otp", label: "التحقق" },
  { key: "organization", label: "المنشأة" },
  { key: "branch", label: "الفرع" },
] as const;

export const STEP_TITLES: Record<string, { title: string; sub: string }> = {
  account: { title: "إنشاء حساب جديد", sub: "أدخل بياناتك لإنشاء حسابك في OpticFlow." },
  otp: { title: "تحقق من رقم جوالك", sub: "أرسلنا رمزاً إلى جوالك، أدخله للمتابعة." },
  organization: { title: "بيانات المنشأة", sub: "معلومات محلك التجاري." },
  branch: { title: "الفرع الرئيسي", sub: "بيانات أول فرع في المنشأة." },
};