import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Eye, EyeOff, ArrowLeft, Loader2, ShieldCheck, AlertCircle, TriangleAlert,
  Mail, Lock, KeyRound, Store, CreditCard, LifeBuoy, Activity, TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/super-admin/services/auth.service";
import { useAppStore } from "@/shared/store/useAppStore";

const FONT = "'IBM Plex Sans Arabic', 'Tajawal', system-ui, sans-serif";

/* ── Security constants (client-side UX guard only — real limits live on the server) ── */
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOGIN_ERROR = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
const OTP_ERROR = "كود التحقق غير صحيح أو منتهي الصلاحية.";

const FEATURES = [
  { icon: Store,      label: "إدارة المحلات" },
  { icon: CreditCard, label: "الاشتراكات" },
  { icon: LifeBuoy,   label: "الدعم الفني" },
  { icon: Activity,   label: "حالة الأنظمة" },
];

/* ── Helpers ───────────────────────────────────────────────────────────── */
function toLatinDigits(s: string) {
  return s
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Counts failed attempts and locks the form temporarily (cosmetic; server must enforce too). */
function useLockout() {
  const [failures, setFailures] = useState(0);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [left]);

  function fail(): boolean {
    const next = failures + 1;
    if (next >= MAX_ATTEMPTS) {
      setFailures(0);
      setLeft(LOCK_SECONDS);
      return true;
    }
    setFailures(next);
    return false;
  }

  return { locked: left > 0, left, fail };
}

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
    </svg>
  );
}

/* ── Shared styles (same language as the store login) ──────────────────── */
const inputBase =
  "w-full h-12 rounded-xl border bg-indigo-50/60 text-right text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 outline-none transition " +
  "focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 " +
  "disabled:cursor-not-allowed disabled:opacity-60";
const inputOk = "border-indigo-100 hover:border-indigo-200";
const inputBad = "border-red-400 hover:border-red-500 focus:border-red-500 focus:ring-red-100";
const iconCls =
  "pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-600";
const btnCls =
  "group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-indigo-500 text-[15px] font-semibold text-white shadow-lg shadow-indigo-300/60 transition hover:from-indigo-500 hover:to-indigo-400 hover:shadow-indigo-400/60 active:from-indigo-700 active:to-indigo-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none";
const arrow = <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />;

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-slate-800">
      {children}
    </label>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-700">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

function Banner({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

/* ── Branding Panel ────────────────────────────────────────────────────── */
function BrandingPanel() {
  return (
    <aside
      className="relative hidden w-[48%] flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14"
      style={{ background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 50%, #1e1b4b 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-violet-500/25 blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse at 60% 40%, #000 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 60% 40%, #000 20%, transparent 70%)",
        }}
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-56 top-1/2 h-[760px] w-[760px] -translate-y-1/2 text-white"
        viewBox="0 0 720 720"
        fill="none"
        stroke="currentColor"
      >
        {[340, 270, 200, 130, 60].map((r, i) => (
          <circle key={r} cx="360" cy="360" r={r} strokeWidth="1" opacity={0.05 + i * 0.03} />
        ))}
        <path d="M120 300 A250 250 0 0 1 300 120" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      </svg>

      <div className="relative flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
          <LogoMark className="h-6 w-6" />
        </div>
        <span className="text-xl font-semibold tracking-tight">OpticFlow</span>
      </div>

      <div className="relative max-w-xl">
        <h2 className="text-[40px] font-bold leading-[1.25] xl:text-[48px]">لوحة إدارة المنصة</h2>
        <p className="mt-4 text-base leading-8 text-indigo-100/90">
          تابع المحلات والاشتراكات والدعم الفني وحالة الأنظمة من مكان واحد.
        </p>

        <div aria-hidden="true" className="relative mt-8 h-[170px] [@media(max-height:800px)]:hidden">
          <div className="of-float absolute right-0 top-0 w-[250px] rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <TrendingUp className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-indigo-200">حالة الأنظمة</p>
                <p className="text-base font-bold">تعمل بشكل طبيعي</p>
              </div>
            </div>
            <div className="mt-3 flex h-8 items-end gap-1.5">
              {[45, 70, 35, 75, 38, 55, 30].map((h, i) => (
                <span key={i} style={{ height: `${h}%` }} className="flex-1 rounded-md bg-gradient-to-t from-indigo-300/50 to-white/80" />
              ))}
            </div>
          </div>

          <div className="of-float-2 absolute bottom-0 left-0 w-[225px] rounded-2xl border border-white/20 bg-white/15 p-3.5 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">دخول محمي</p>
                <p className="text-xs text-indigo-200">تحقق بخطوتين</p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/25" />
            </div>
          </div>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 [@media(max-height:640px)]:hidden">
          {FEATURES.map((f) => (
            <li key={f.label} className="flex items-center gap-3 text-[15px] text-indigo-50">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <f.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              {f.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-indigo-300">© 2026 OpticFlow. جميع الحقوق محفوظة.</p>
    </aside>
  );
}

/* ── Step 1 — Login Form ───────────────────────────────────────────────── */
function LoginForm({ onSuccess }: { onSuccess: (challengeToken: string) => void }) {
  const navigate = useNavigate();
  const setAuth = useAppStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const { locked, left, fail } = useLockout();

  function onPasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState?.("CapsLock") ?? false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading || locked) return;

    const cleanEmail = email.trim().toLowerCase();
    const errs: typeof fieldErrors = {};
    if (!cleanEmail) errs.email = "أدخل البريد الإلكتروني";
    else if (cleanEmail.length > 254 || !EMAIL_RE.test(cleanEmail)) errs.email = "البريد الإلكتروني غير صالح";
    if (!password) errs.password = "أدخل كلمة المرور";
    else if (password.length > 128) errs.password = "كلمة المرور طويلة جدًا";

    setFieldErrors(errs);
    setError("");
    if (errs.email || errs.password) {
      document.getElementById(errs.email ? "email" : "password")?.focus();
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login({ email: cleanEmail, password });
      const data = res.data;
      if (!data.requires_two_factor && data.token && data.admin) {
        setPassword("");
        setAuth(data.token, data.admin);
        navigate("/dashboard");
      } else if (data.requires_two_factor && data.challenge_token) {
        setPassword("");
        onSuccess(data.challenge_token);
      } else {
        throw new Error("invalid-response");
      }
    } catch {
      // Never surface raw server messages: keep one generic message (no account enumeration).
      setPassword("");
      setShowPass(false);
      setError(LOGIN_ERROR);
      fail();
    } finally {
      setLoading(false);
    }
  }

  const busy = loading || locked;

  return (
    <>
      <header className="mb-6">
        <h1 className="text-[28px] font-bold text-slate-900">أهلاً بعودتك</h1>
        <p className="mt-1.5 text-sm text-slate-500">سجّل دخولك للوصول إلى لوحة إدارة المنصة.</p>
      </header>

      {(error || locked) && (
        <Banner>{locked ? `محاولات كثيرة. حاول مرة أخرى بعد ${left} ثانية.` : error}</Banner>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="email">البريد الإلكتروني</Label>
          <div className="group relative">
            <Mail className={iconCls} aria-hidden="true" />
            <input
              id="email"
              name="username"
              dir="ltr"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={254}
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-err" : undefined}
              className={`${inputBase} pl-4 pr-12 ${fieldErrors.email ? inputBad : inputOk}`}
            />
          </div>
          {fieldErrors.email && <FieldError id="email-err">{fieldErrors.email}</FieldError>}
        </div>

        <div>
          <Label htmlFor="password">كلمة المرور</Label>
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
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "password-err" : undefined}
              className={`${inputBase} pl-12 pr-12 ${fieldErrors.password ? inputBad : inputOk}`}
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              disabled={busy}
              aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              aria-pressed={showPass}
              className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-100/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {showPass ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {fieldErrors.password && <FieldError id="password-err">{fieldErrors.password}</FieldError>}
          {capsOn && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-amber-700" role="status">
              <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              زر Caps Lock مفعّل
            </p>
          )}
        </div>

        <button type="submit" disabled={busy} className={btnCls}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              جارٍ تسجيل الدخول
            </>
          ) : locked ? (
            `انتظر ${left} ث`
          ) : (
            <>
              {arrow}
              تسجيل الدخول
            </>
          )}
        </button>
      </form>
    </>
  );
}

/* ── Step 2 — OTP Form ─────────────────────────────────────────────────── */
function OtpForm({ challengeToken, onBack }: { challengeToken: string; onBack: () => void }) {
  const navigate = useNavigate();
  const setAuth = useAppStore((s) => s.setAuth);

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { locked, left, fail } = useLockout();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading || locked || code.length < 4) return;
    setError("");
    setLoading(true);
    try {
      const res = await authService.twoFactor({ challenge_token: challengeToken, code });
      if (!res.data.token || !res.data.admin) throw new Error("invalid-response");
      setAuth(res.data.token, res.data.admin);
      navigate("/dashboard");
    } catch {
      setCode("");
      setError(OTP_ERROR);
      // After too many wrong codes, drop the challenge and restart from the password step.
      if (fail()) onBack();
      else inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  const busy = loading || locked;

  return (
    <>
      <header className="mb-6">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-[28px] font-bold text-slate-900">التحقق بخطوتين</h1>
        <p className="mt-1.5 text-sm text-slate-500">أدخل الكود المُرسل إليك لإتمام تسجيل الدخول.</p>
      </header>

      {(error || locked) && (
        <Banner>{locked ? `محاولات كثيرة. حاول مرة أخرى بعد ${left} ثانية.` : error}</Banner>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="otp">كود التحقق</Label>
          <div className="group relative">
            <KeyRound className={iconCls} aria-hidden="true" />
            <input
              ref={inputRef}
              id="otp"
              name="otp"
              dir="ltr"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(toLatinDigits(e.target.value).replace(/\D/g, "").slice(0, 6))}
              disabled={busy}
              aria-invalid={!!error}
              className={`${inputBase} px-12 text-center font-mono text-lg tracking-[0.5em] ${error ? inputBad : inputOk}`}
            />
          </div>
        </div>

        <button type="submit" disabled={busy || code.length < 4} className={btnCls}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              جارٍ التحقق
            </>
          ) : locked ? (
            `انتظر ${left} ث`
          ) : (
            <>
              {arrow}
              تأكيد
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-lg py-1 text-center text-sm text-slate-500 transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          رجوع لتسجيل الدخول
        </button>
      </form>
    </>
  );
}

/* ── Main Page ─────────────────────────────────────────────────────────── */
export function LoginPage() {
  const [step, setStep] = useState<"login" | "otp">("login");
  const [challengeToken, setChallengeToken] = useState("");

  function handleLoginSuccess(token: string) {
    setChallengeToken(token);
    setStep("otp");
  }

  function backToLogin() {
    setChallengeToken("");
    setStep("login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50 lg:h-screen lg:overflow-hidden" dir="rtl" style={{ fontFamily: FONT }}>
      <style>{`
        @keyframes of-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
        @media (prefers-reduced-motion: no-preference) {
          .of-float   { animation: of-float 7s ease-in-out infinite; }
          .of-float-2 { animation: of-float 9s ease-in-out -3s infinite; }
        }
      `}</style>

      <BrandingPanel />

      <main className="relative flex flex-1 justify-center overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-5 py-8 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
        </div>

        <div className="relative my-auto w-full max-w-[460px]">
          <div className="mb-5 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-300/60">
              <LogoMark className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold text-slate-900">OpticFlow</span>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-indigo-100/70 sm:p-8">
            {step === "login" ? (
              <LoginForm onSuccess={handleLoginSuccess} />
            ) : (
              <OtpForm challengeToken={challengeToken} onBack={backToLogin} />
            )}

            <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-[13px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
              اتصال مشفّر. لا تشارك كلمة المرور مع أي شخص.
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-slate-500">هذه الصفحة مخصصة لفريق المنصة الداخلي فقط.</p>
        </div>
      </main>
    </div>
  );
}