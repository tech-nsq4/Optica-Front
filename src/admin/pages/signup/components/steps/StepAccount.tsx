import { useState } from "react";
import { User, Phone, Lock, Eye, EyeOff } from "lucide-react";
import { Field, InputWrapper, ErrorMsg, SubmitButton } from "../primitives";
import { inputCls } from "../../constants";

interface Props {
  isPending: boolean;
  error:     string;
  onSubmit:  (v: { name: string; phone: string; password: string; passwordConfirm: string }) => void;
}

function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
      className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );
}

export function StepAccount({ isPending, error, onSubmit }: Props) {
  const [name,    setName]    = useState("");
  const [phone,   setPhone]   = useState("");
  const [pass,    setPass]    = useState("");
  const [confirm, setConfirm] = useState("");
  const [showP,   setShowP]   = useState(false);
  const [showC,   setShowC]   = useState(false);

  const passMatch = confirm === "" || pass === confirm;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passMatch) return;
    onSubmit({ name, phone, password: pass, passwordConfirm: confirm });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <Field label="الاسم الكامل" hint="كما هو في بطاقتك الشخصية">
        <InputWrapper icon={User}>
          <input dir="rtl" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="أحمد العتيبي" required autoComplete="name" className={inputCls} />
        </InputWrapper>
      </Field>

      <Field label="رقم الجوال" hint="سيصلك رمز التحقق على هذا الرقم">
        <InputWrapper icon={Phone}>
          <input dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="05xxxxxxxx" required autoComplete="tel" className={`${inputCls} text-right`} />
        </InputWrapper>
      </Field>

      <Field label="كلمة المرور" hint="8 أحرف على الأقل">
        <InputWrapper icon={Lock}>
          <input dir="ltr" type={showP ? "text" : "password"} value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="••••••••" required minLength={8} autoComplete="new-password"
            className={`${inputCls} pl-11`} />
          <EyeToggle shown={showP} onToggle={() => setShowP((v) => !v)} />
        </InputWrapper>
      </Field>

      <Field label="تأكيد كلمة المرور">
        <InputWrapper icon={Lock}>
          <input dir="ltr" type={showC ? "text" : "password"} value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••" required autoComplete="new-password"
            aria-invalid={!passMatch}
            className={`${inputCls} pl-11 ${!passMatch ? "border-red-400 focus:border-red-400 focus:ring-red-500/10" : ""}`} />
          <EyeToggle shown={showC} onToggle={() => setShowC((v) => !v)} />
        </InputWrapper>
        {!passMatch && <p className="text-[12px] text-red-600">كلمتا المرور غير متطابقتين</p>}
      </Field>

      <ErrorMsg msg={error} />

      <div className="pt-1">
        <SubmitButton loading={isPending} label="متابعة" disabled={!passMatch} />
      </div>

    </form>
  );
}