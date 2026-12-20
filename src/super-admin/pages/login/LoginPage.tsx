import {
  useEffect, useRef, useState,
  type FormEvent, type KeyboardEvent, type ReactNode,
} from "react";
import {
  Eye, EyeOff, ArrowLeft, Loader2, ShieldCheck, AlertCircle,
  Mail, Lock, KeyRound, Store, CreditCard, LifeBuoy, Activity,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/super-admin/services/auth.service";
import type { LoginResponse, TwoFactorResponse } from "@/super-admin/services/auth.service";
import { useAppStore } from "@/shared/store/useAppStore";

const FONT = "'Careem', system-ui, sans-serif";

/* ── Security constants (client-side UX guard only — real limits live on the server) ── */
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOGIN_ERROR = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
const OTP_ERROR = "كود التحقق غير صحيح أو منتهي الصلاحية.";

const FEATURES = [
  { icon: Store,      label: "إدارة المحلات" },
  { icon: CreditCard, label: "الاشتراكات والفواتير" },
  { icon: LifeBuoy,   label: "الدعم الفني" },
  { icon: Activity,   label: "حالة الأنظمة" },
];

/* ── Helpers ───────────────────────────────────────────────────────────── */
function toLatinDigits(s: string) {
  return s
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Unwraps the API envelope whether `api.post` returns the Axios response or the body itself. */
function inner<D>(res: unknown): D {
  const first = (res as { data?: unknown } | null)?.data;
  if (first && typeof first === "object" && "data" in first && (first as { data?: unknown }).data) {
    return (first as { data: D }).data;
  }
  return first as D;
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

/** Brand mark: an aperture / lens. */
function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v5.5M20.2 7.5l-4.8 2.8M20.2 16.5l-4.8-2.8M12 21v-5.5M3.8 16.5l4.8-2.8M3.8 7.5l4.8 2.8" />
    </svg>
  );
}

/** The signature visual: a lens refracting light into a spectrum. */
function LensArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 640 640" className="pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 xl:h-[860px] xl:w-[860px]">
      <defs>
        <radialGradient id="lg-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a5b4fc" stopOpacity=".55" />
          <stop offset="45%" stopColor="#6366f1" stopOpacity=".18" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lg-spec" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="35%" stopColor="#818cf8" />
          <stop offset="70%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
        <linearGradient id="lg-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity=".7" />
          <stop offset="100%" stopColor="#fff" stopOpacity=".05" />
        </linearGradient>
      </defs>

      <circle cx="320" cy="320" r="300" fill="url(#lg-glow)" />

      {/* outer rings */}
      <circle cx="320" cy="320" r="290" fill="none" stroke="#fff" strokeOpacity=".07" />
      <g className="of-spin" style={{ transformOrigin: "320px 320px" }}>
        <circle cx="320" cy="320" r="250" fill="none" stroke="#fff" strokeOpacity=".22" strokeDasharray="2 10" strokeLinecap="round" />
      </g>

      {/* spectrum arcs — light split by the lens */}
      <g fill="none" strokeLinecap="round" stroke="url(#lg-spec)">
        <path d="M110 380 A220 220 0 0 1 380 112" strokeWidth="3" opacity=".9" />
        <path d="M138 396 A196 196 0 0 1 396 140" strokeWidth="2" opacity=".6" />
        <path d="M166 412 A172 172 0 0 1 412 168" strokeWidth="1.5" opacity=".4" />
      </g>

      {/* lens body */}
      <circle cx="320" cy="320" r="128" fill="#ffffff" fillOpacity=".06" stroke="url(#lg-edge)" strokeWidth="1.5" />
      <circle cx="320" cy="320" r="92" fill="none" stroke="#fff" strokeOpacity=".18" />
      <circle cx="320" cy="320" r="56" fill="#fff" fillOpacity=".08" stroke="#fff" strokeOpacity=".3" />
      {/* highlight */}
      <path d="M246 268 A92 92 0 0 1 300 232" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />
      {/* focus ticks */}
      <g stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round">
        <path d="M320 168v22M320 450v22M168 320h22M450 320h22" />
      </g>
      <circle cx="320" cy="320" r="5" fill="#fff" />
    </svg>
  );
}

/* ── Shared styles ─────────────────────────────────────────────────────── */
const inputBase =
  "w-full h-[52px] rounded-2xl border bg-slate-50 text-right text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 outline-none transition-all duration-200 " +
  "focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 " +
  "disabled:cursor-not-allowed disabled:opacity-60";
const inputOk = "border-slate-200 hover:border-slate-300";
const inputBad = "border-red-400 bg-red-50/50 hover:border-red-500 focus:border-red-500 focus:ring-red-500/15";
const iconCls =
  "pointer-events-none absolute right-4 top-1/2 h-[19px] w-[19px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-600";
const btnCls =
  "group relative mt-2 flex h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-2xl text-[15px] font-bold text-white " +
  "bg-gradient-to-l from-indigo-600 via-indigo-600 to-violet-600 shadow-[0_10px_30px_-8px_rgba(79,70,229,.65)] " +
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-8px_rgba(79,70,229,.75)] active:translate-y-0 " +
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 " +
  "disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none";
const arrow = <ArrowLeft className="h-[18px] w-[18px] transition-transform group-hover:-translate-x-1" aria-hidden="true" />;

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-semibold text-slate-700">
      {children}
    </label>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

function Banner({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

/* ── Branding Panel ────────────────────────────────────────────────────── */
function BrandingPanel() {
  return (
    <aside
      className="relative hidden w-[50%] flex-col justify-between overflow-hidden p-12 text-white lg:flex xl:p-16"
      style={{ background: "radial-gradient(120% 90% at 20% 10%, #312e81 0%, #1e1b4b 45%, #0b0a24 100%)" }}
    >
      <LensArt />

      <div className="relative flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/25 backdrop-blur">
          <LogoMark className="h-6 w-6" />
        </span>
        <span className="text-xl font-bold tracking-tight">OpticFlow</span>
      </div>

      <div className="relative max-w-lg">
        <h2 className="text-[44px] font-extrabold leading-[1.2] xl:text-[56px]">
          كل محل بصريات،
          <br />
          <span className="bg-gradient-to-l from-cyan-300 via-indigo-200 to-pink-300 bg-clip-text text-transparent">
            في بؤرة واحدة.
          </span>
        </h2>
        <p className="mt-5 max-w-md text-base leading-8 text-indigo-100/80">
          لوحة تحكم المنصة: تابع المحلات والاشتراكات والدعم الفني وحالة الأنظمة من مكان واحد.
        </p>

        <ul className="mt-10 grid grid-cols-2 gap-x-8 text-[15px] text-indigo-50 [@media(max-height:680px)]:hidden">
          {FEATURES.map((f) => (
            <li key={f.label} className="flex items-center gap-3 border-t border-white/10 py-4">
              <f.icon className="h-[18px] w-[18px] shrink-0 text-indigo-300" aria-hidden="true" />
              {f.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-indigo-300/80">© 2026 OpticFlow. جميع الحقوق محفوظة.</p>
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
    const errs: { email?: string; password?: string } = {};
    if (!cleanEmail) errs.email = "أدخل البريد الإلكتروني";
    else if (!EMAIL_RE.test(cleanEmail)) errs.email = "البريد الإلكتروني غير صالح";
    if (!password) errs.password = "أدخل كلمة المرور";

    setFieldErrors(errs);
    setError("");
    if (errs.email || errs.password) {
      document.getElementById(errs.email ? "email" : "password")?.focus();
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login({ email: cleanEmail, password });
      const data = inner<NonNullable<LoginResponse["data"]>>(res);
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
      <header className="mb-5">
        <h1 className="text-[30px] font-extrabold text-slate-900">أهلاً بعودتك</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">سجّل دخولك للوصول إلى لوحة إدارة المنصة.</p>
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
              id="email" name="username" dir="ltr" type="email" inputMode="email"
              autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              maxLength={254} placeholder="admin@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy}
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
              id="password" name="password" dir="ltr" type={showPass ? "text" : "password"}
              autoComplete="current-password" maxLength={128} placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
              onKeyUp={onPasswordKey} onBlur={() => setCapsOn(false)}
              disabled={busy}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? "password-err" : undefined}
              className={`${inputBase} pl-12 pr-12 ${fieldErrors.password ? inputBad : inputOk}`}
            />
            <button
              type="button" onClick={() => setShowPass((v) => !v)} disabled={busy}
              aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} aria-pressed={showPass}
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {showPass ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {fieldErrors.password && <FieldError id="password-err">{fieldErrors.password}</FieldError>}
          {capsOn && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-amber-700" role="status">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              زر Caps Lock مفعّل
            </p>
          )}
        </div>

        <button type="submit" disabled={busy} className={btnCls}>
          {loading ? (
            <>
              <Loader2 className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" aria-hidden="true" />
              جارٍ تسجيل الدخول
            </>
          ) : locked ? (
            `انتظر ${left} ث`
          ) : (
            <>
              تسجيل الدخول
              {arrow}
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
  const { fail } = useLockout();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading || code.length < 4) return;
    setError("");
    setLoading(true);
    try {
      const res = await authService.twoFactor({ challenge_token: challengeToken, code });
      const out = inner<TwoFactorResponse["data"]>(res);
      if (!out?.token || !out?.admin) throw new Error("invalid-response");
      setAuth(out.token, out.admin);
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

  return (
    <>
      <header className="mb-5">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-300/60">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="text-[30px] font-extrabold text-slate-900">التحقق بخطوتين</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">أدخل الكود المُرسل إليك لإتمام تسجيل الدخول.</p>
      </header>

      {error && <Banner>{error}</Banner>}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="otp">كود التحقق</Label>
          <div className="group relative">
            <KeyRound className={iconCls} aria-hidden="true" />
            <input
              ref={inputRef} id="otp" name="otp" dir="ltr" type="text" inputMode="numeric"
              autoComplete="one-time-code" placeholder="000000" maxLength={6} value={code}
              onChange={(e) => setCode(toLatinDigits(e.target.value).replace(/\D/g, "").slice(0, 6))}
              disabled={loading} aria-invalid={!!error}
              className={`${inputBase} px-12 text-center font-mono text-xl font-bold tracking-[0.5em] ${error ? inputBad : inputOk}`}
            />
          </div>
        </div>

        <button type="submit" disabled={loading || code.length < 4} className={btnCls}>
          {loading ? (
            <>
              <Loader2 className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" aria-hidden="true" />
              جارٍ التحقق
            </>
          ) : (
            <>
              تأكيد
              {arrow}
            </>
          )}
        </button>

        <button
          type="button" onClick={onBack}
          className="w-full rounded-lg py-1 text-center text-sm font-medium text-slate-500 transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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
    <div className="flex min-h-screen bg-[#f6f5ff] lg:h-screen lg:overflow-hidden" dir="rtl" style={{ fontFamily: FONT }}>
      <style>{`
        @keyframes of-spin { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: no-preference) {
          .of-spin { animation: of-spin 90s linear infinite; }
        }
      `}</style>

      <BrandingPanel />

      <main className="relative flex flex-1 justify-center overflow-y-auto px-5 py-6 sm:px-8 lg:overflow-hidden lg:py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl" />
          <div className="absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-violet-300/25 blur-3xl" />
        </div>

        <div className="relative my-auto w-full max-w-[460px]">
          <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-300/60">
              <LogoMark className="h-6 w-6" />
            </span>
            <span className="text-xl font-bold text-slate-900">OpticFlow</span>
          </div>

          <div className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-20px_rgba(49,46,129,.28)] ring-1 ring-slate-900/5 sm:p-8">
            {step === "login" ? (
              <LoginForm onSuccess={handleLoginSuccess} />
            ) : (
              <OtpForm challengeToken={challengeToken} onBack={backToLogin} />
            )}

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[13px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
              اتصال مشفّر. لا تشارك كلمة المرور مع أي شخص.
            </div>
          </div>

          <p className="mt-4 text-center text-sm text-slate-500 [@media(max-height:820px)]:hidden">هذه الصفحة مخصصة لفريق المنصة الداخلي فقط.</p>
        </div>
      </main>
    </div>
  );
}