import { useEffect, useState } from "react";
import { useAdminLogin } from "@/admin/hooks/useAdminAuth";
import { useLoginAttempts } from "./hooks/useLoginAttempts";
import { LoginBranding } from "./components/LoginBranding";
import { LoginForm } from "./components/LoginForm";
import { LogoMark } from "./components/LogoMark";
import { FONT, INPUT_BASE, INPUT_OK, INPUT_BAD, ICON_CLS } from "./constants";
import { validate, normalizePhone, normalizeSlug, type Errors } from "./utils/validation";

export function AdminLoginPage() {
  const { login, isPending: loading, error } = useAdminLogin();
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
      // The error is surfaced through `error` from useAdminLogin
    }
  }

  return (
    <div
      className="flex min-h-screen bg-white lg:h-screen lg:overflow-hidden"
      dir="rtl"
      style={{ fontFamily: FONT }}
    >
      <LoginBranding LogoMark={LogoMark} />

      <main className="relative flex flex-1 bg-gradient-to-br from-indigo-100/70 via-violet-50/60 to-white px-5 py-8 sm:px-8 lg:overflow-y-auto">
        {/* Clipped so the blurred blobs never create scrollbars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
        </div>

        <div className="relative m-auto w-full max-w-[440px]">
          {/* Mobile logo */}
          <div className="mb-4 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-300/60">
              <LogoMark className="h-6 w-6" />
            </div>
            <span dir="ltr" className="text-xl font-bold text-slate-900">
              OpticFlow
            </span>
          </div>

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

          <p className="mt-4 text-center text-sm text-slate-500">
            محل جديد؟{" "}
            <a
              href="/signup"
              className="rounded font-bold text-indigo-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              سجّل محلك مجاناً
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}