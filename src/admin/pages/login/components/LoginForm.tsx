import { useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Store,
  User,
  Lock,
  ArrowLeft,
  AlertCircle,
  TriangleAlert,
} from "lucide-react";
import { Field } from "./Field";
import { LOCK_SECONDS } from "../constants";

interface LoginFormProps {
  onSubmit: (slug: string, identifier: string, password: string) => Promise<void>;
  loading: boolean;
  locked: boolean;
  lockLeft: number;
  formError: string | null;
  fieldErrors: Partial<Record<"slug" | "identifier" | "password", string>>;
  iconCls: string;
  inputBase: string;
  inputOk: string;
  inputBad: string;
}

export function LoginForm({
  onSubmit,
  loading,
  locked,
  lockLeft,
  formError,
  fieldErrors,
  iconCls,
  inputBase,
  inputOk,
  inputBad,
}: LoginFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [slug, setSlug] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [capsOn, setCapsOn] = useState(false);

  const busy = loading || locked;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    await onSubmit(slug, identifier, password);
  }

  function onPasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState?.("CapsLock") ?? false);
  }

  return (
    <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_30px_80px_-30px_rgba(79,70,229,0.35)] sm:p-8">
      <header className="mb-5">
        <h1 className="text-2xl font-extrabold leading-tight text-slate-900">أهلاً بعودتك</h1>
        <p className="mt-1.5 text-sm leading-6 text-slate-500">
          سجّل دخولك للوصول إلى لوحة إدارة المحل.
        </p>
      </header>

      {(formError || locked) && (
        <div
          role="alert"
          className="mb-5 overflow-hidden rounded-xl border border-red-200 bg-red-50 text-sm text-red-800"
        >
          <div className="flex items-start gap-3 px-4 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="pt-1 leading-6">
              {locked ? `محاولات كثيرة. حاول مرة أخرى بعد ${lockLeft} ثانية.` : formError}
            </p>
          </div>
          {locked && (
            <div className="h-1 bg-red-100" aria-hidden="true">
              <div
                className="h-full bg-red-500 transition-[width] duration-1000 ease-linear"
                style={{ width: `${(lockLeft / LOCK_SECONDS) * 100}%` }}
              />
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4" autoComplete="on">
        {/* Store Slug Field */}
        <Field id="slug" label="رابط المحل" error={fieldErrors.slug}>
          {({ describedBy, invalid }) => (
            <div className="group relative">
              <Store className={iconCls} aria-hidden="true" />
              <input
                id="slug"
                name="shop"
                dir="ltr"
                type="text"
                inputMode="text"
                autoComplete="organization"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={40}
                placeholder="noor-vision"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={busy}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                className={`${inputBase} pr-12 pl-4 ${invalid ? inputBad : inputOk}`}
              />
            </div>
          )}
        </Field>

        {/* Identifier Field — جوال / بريد / اسم مستخدم */}
        <Field id="identifier" label="الجوال / البريد / اسم المستخدم" error={fieldErrors.identifier}>
          {({ describedBy, invalid }) => (
            <div className="group relative">
              <User className={iconCls} aria-hidden="true" />
              <input
                id="identifier"
                name="username"
                dir="ltr"
                type="text"
                inputMode="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={80}
                placeholder="05xxxxxxxx أو user@example.com أو username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={busy}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                className={`${inputBase} pr-12 pl-4 ${invalid ? inputBad : inputOk}`}
              />
            </div>
          )}
        </Field>

        {/* Password Field */}
        <Field id="password" label="كلمة المرور" error={fieldErrors.password}>
          {({ describedBy, invalid }) => (
            <>
              <div className="group relative">
                <Lock className={iconCls} aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  dir="ltr"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  maxLength={128}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={onPasswordKey}
                  onKeyDown={onPasswordKey}
                  onBlur={() => setCapsOn(false)}
                  disabled={busy}
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  className={`${inputBase} pr-12 pl-12 ${invalid ? inputBad : inputOk}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  disabled={busy}
                  aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  aria-pressed={showPass}
                  className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/80 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed"
                >
                  {showPass ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
              {capsOn && (
                <p
                  className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-amber-700"
                  role="status"
                >
                  <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  زر Caps Lock مفعّل
                </p>
              )}
            </>
          )}
        </Field>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={busy}
          className="group mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-[15px] font-bold text-white shadow-lg shadow-indigo-300/60 transition hover:shadow-xl hover:shadow-indigo-400/50 hover:brightness-110 active:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:brightness-100"
        >
          {loading ? (
            <>
              <Loader2
                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              جارٍ تسجيل الدخول
            </>
          ) : locked ? (
            `انتظر ${lockLeft} ث`
          ) : (
            <>
              <ArrowLeft
                className="h-4 w-4 transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
              تسجيل الدخول
            </>
          )}
        </button>
      </form>

      {/* Security Notice */}
      <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
        اتصال مشفّر. لا تشارك كلمة المرور مع أي شخص.
      </div>
    </div>
  );
}
