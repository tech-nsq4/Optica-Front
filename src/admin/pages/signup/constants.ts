export const FONT = "'IBM Plex Sans Arabic', 'Tajawal', system-ui, sans-serif";

export const inputCls =
  "w-full h-12 rounded-xl border border-slate-200 bg-slate-50/80 px-4 pr-12 text-[14px] text-slate-800 " +
  "placeholder:text-slate-400 outline-none transition-all duration-200 " +
  "hover:border-indigo-300 hover:bg-white focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

export const STEPS = [
  { key: "account",      label: "الحساب"  },
  { key: "otp",          label: "التحقق"  },
  { key: "organization", label: "المنشأة" },
  { key: "branch",       label: "الفرع"   },
] as const;

export const STEP_TITLES: Record<string, { title: string; sub: string }> = {
  account:      { title: "إنشاء حساب جديد",    sub: "أدخل بياناتك لإنشاء حسابك في OpticFlow." },
  otp:          { title: "تحقق من رقم جوالك",  sub: "أرسلنا رمزاً إلى جوالك، أدخله للمتابعة." },
  organization: { title: "بيانات المنشأة",      sub: "معلومات محلك التجاري."                    },
  branch:       { title: "الفرع الرئيسي",       sub: "بيانات أول فرع في المنشأة."               },
};
