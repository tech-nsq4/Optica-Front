import { useEffect, useState } from "react";
import { useAdminLogin } from "@/admin/hooks/useAdminAuth";
import { useLoginPreview } from "@/admin/hooks/useLoginPreview";
import { useLoginAttempts } from "./hooks/useLoginAttempts";
import { LoginBranding } from "./components/LoginBranding";
import { LoginForm } from "./components/LoginForm";
import { LogoMark } from "./components/LogoMark";
import { FONT, FEATURES, INPUT_BASE, INPUT_OK, INPUT_BAD, ICON_CLS } from "./constants";
import { validate, normalizePhone, normalizeSlug, type Errors } from "./utils/validation";

/* ── Page ──────────────────────────────────────────────────────────────── */
export function AdminLoginPage() {
  const { login, isPending: loading, error } = useAdminLogin();
  const previewData = useLoginPreview();
  const { locked, lockLeft, formError, registerFailure, clearFormError } = useLoginAttempts();

  const [fieldErrors, setFieldErrors] = useState<Errors>({});

  useEffect(() => {
    if (error) registerFailure();
  }, [error]); 

  async function handleFormSubmit(slug: string, phone: string, password: string) {
    const cleanSlug = normalizeSlug(slug);
    const cleanPhone = normalizePhone(phone);

    const errs = validate(cleanSlug, cleanPhone, password);
    setFieldErrors(errs);
    clearFormError();

    const firstBad = (["slug", "phone", "password"] as const).find((k) => errs[k]);
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }

    try {
      await login(cleanPhone, password, cleanSlug);
    } catch {
      registerFailure();
    }
  }

  return (
    <div className="h-screen flex bg-slate-50 overflow-hidden" dir="rtl" style={{ fontFamily: FONT }}>
      <style>{`
        @keyframes of-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
        @media (prefers-reduced-motion: no-preference) {
          .of-float   { animation: of-float 7s ease-in-out infinite; }
          .of-float-2 { animation: of-float 9s ease-in-out -3s infinite; }
        }
      `}</style>

      {/* ── Branding Section ───────────────────────────────── */}
      <LoginBranding features={FEATURES} previewData={previewData} LogoMark={LogoMark} />

      {/* ── Form Section ───────────────────────────────────── */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-6 sm:px-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50 max-h-screen">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

        <div className="relative w-full max-w-[440px]">
          {/* Mobile Logo */}
          <div className="mb-4 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-300/60">
              <LogoMark className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold text-slate-900">OpticFlow</span>
          </div>

          {/* Login Form */}
          <LoginForm
            onSubmit={handleFormSubmit}
            loading={loading}
            locked={locked}
            lockLeft={lockLeft}
            formError={formError}
            fieldErrors={fieldErrors}
            iconCls={ICON_CLS}
            inputBase={INPUT_BASE}
            inputOk={INPUT_OK}
            inputBad={INPUT_BAD}
          />

          {/* Signup Link */}
          <p className="mt-4 text-center text-sm text-slate-500">
            محل جديد؟{" "}
            <a
              href="/admin/signup"
              className="rounded font-semibold text-indigo-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              سجّل محلك مجاناً
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
