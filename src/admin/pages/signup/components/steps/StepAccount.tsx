import { useState } from "react";
import { User, Phone, Lock, Eye, EyeOff } from "lucide-react";
import { Field, InputWrapper, ErrorMsg, SubmitButton } from "../primitives";
import { inputBaseCls, inputToneCls, inputCls } from "../../constants";

interface Props {
  isPending: boolean;
  error: string;
  onSubmit: (v: { name: string; phone: string; password: string; passwordConfirm: string }) => void;
}

interface Errs {
  name?: string;
  phone?: string;
  password?: string;
  confirm?: string;
}

function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
      aria-pressed={shown}
      className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/80 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      {shown ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
    </button>
  );
}

function validate(name: string, phone: string, pass: string, confirm: string): Errs {
  const errs: Errs = {};

  if (!name.trim()) {
    errs.name = "الاسم مطلوب";
  } else if (name.trim().split(/\s+/).length < 2) {
    errs.name = "أدخل الاسم الكامل (الاسم والكنية على الأقل)";
  }

  const cleanPhone = phone.replace(/\s/g, "");
  if (!cleanPhone) {
    errs.phone = "رقم الجوال مطلوب";
  } else if (!/^05\d{8}$/.test(cleanPhone)) {
    errs.phone = "أدخل رقم جوال سعودي صحيح (05xxxxxxxx)";
  }

  if (!pass) {
    errs.password = "كلمة المرور مطلوبة";
  } else if (pass.length < 8) {
    errs.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
  } else if (!/[A-Z]/.test(pass) && !/[a-z]/.test(pass)) {
    errs.password = "يجب أن تحتوي على حروف إنجليزية";
  }

  if (!confirm) {
    errs.confirm = "تأكيد كلمة المرور مطلوب";
  } else if (pass !== confirm) {
    errs.confirm = "كلمتا المرور غير متطابقتين";
  }

  return errs;
}

export function StepAccount({ isPending, error, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showP, setShowP] = useState(false);
  const [showC, setShowC] = useState(false);
  const [errs, setErrs] = useState<Errs>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function touch(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const all = validate(name, phone, pass, confirm);
    setErrs(all);
    setTouched({ name: true, phone: true, password: true, confirm: true });
    if (Object.keys(all).length > 0) return;
    onSubmit({ name, phone, password: pass, passwordConfirm: confirm });
  }

  const liveErrs = touched.name || touched.phone || touched.password || touched.confirm
    ? validate(name, phone, pass, confirm)
    : errs;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field label="الاسم الكامل" hint="كما هو في بطاقتك الشخصية" error={touched.name ? liveErrs.name : undefined}>
        <InputWrapper icon={User} hasError={!!(touched.name && liveErrs.name)}>
          <input
            dir="rtl"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => touch("name")}
            placeholder="أحمد العتيبي"
            autoComplete="name"
            className={`${inputBaseCls} ${touched.name && liveErrs.name ? inputToneCls.bad : inputToneCls.ok}`}
          />
        </InputWrapper>
      </Field>

      <Field label="رقم الجوال" hint="سيصلك رمز التحقق على هذا الرقم" error={touched.phone ? liveErrs.phone : undefined}>
        <InputWrapper icon={Phone} hasError={!!(touched.phone && liveErrs.phone)}>
          <input
            dir="ltr"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => touch("phone")}
            placeholder="05xxxxxxxx"
            autoComplete="tel"
            className={`${inputBaseCls} text-right ${touched.phone && liveErrs.phone ? inputToneCls.bad : inputToneCls.ok}`}
          />
        </InputWrapper>
      </Field>

      <Field label="كلمة المرور" hint="8 أحرف على الأقل" error={touched.password ? liveErrs.password : undefined}>
        <InputWrapper icon={Lock} hasError={!!(touched.password && liveErrs.password)}>
          <input
            dir="ltr"
            type={showP ? "text" : "password"}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            onBlur={() => touch("password")}
            placeholder="••••••••"
            autoComplete="new-password"
            className={`${inputBaseCls} pl-12 ${touched.password && liveErrs.password ? inputToneCls.bad : inputToneCls.ok}`}
          />
          <EyeToggle shown={showP} onToggle={() => setShowP((v) => !v)} />
        </InputWrapper>
      </Field>

      <Field label="تأكيد كلمة المرور" error={touched.confirm ? liveErrs.confirm : undefined}>
        <InputWrapper icon={Lock} hasError={!!(touched.confirm && liveErrs.confirm)}>
          <input
            dir="ltr"
            type={showC ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => touch("confirm")}
            placeholder="••••••••"
            autoComplete="new-password"
            aria-invalid={!!(touched.confirm && liveErrs.confirm)}
            className={`${inputBaseCls} pl-12 ${touched.confirm && liveErrs.confirm ? inputToneCls.bad : inputToneCls.ok}`}
          />
          <EyeToggle shown={showC} onToggle={() => setShowC((v) => !v)} />
        </InputWrapper>
      </Field>

      <ErrorMsg msg={error} />

      <div className="pt-1">
        <SubmitButton loading={isPending} label="متابعة" />
      </div>
    </form>
  );
}
