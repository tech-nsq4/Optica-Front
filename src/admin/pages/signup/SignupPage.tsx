import { Link } from "react-router-dom";
import { useSignup } from "@/admin/hooks/useSignup";
import { FONT } from "./constants";
import { LogoMark } from "./components/primitives";
import { StepBar } from "./components/StepBar";
import { StepAccount, StepOtp, StepOrganization, StepBranch } from "./components/steps";
import { SignupBranding } from "./components/SignupBranding";

const STEP_COPY: Record<string, { title: string; subtitle: string }> = {
  account:      { title: "أنشئ حسابك",            subtitle: "ابدأ ببياناتك الشخصية، وهتكمل باقي الإعداد في خطوات بسيطة." },
  otp:          { title: "تحقق من رقم جوالك",     subtitle: "أدخل الرمز المرسل إليك لتأكيد الحساب." },
  organization: { title: "بيانات المنشأة",         subtitle: "عرّفنا بمحلك لنجهّز لك النظام." },
  branch:       { title: "الفرع الرئيسي",          subtitle: "آخر خطوة قبل ما تبدأ." },
};

export function SignupPage() {
  const {
    step, isPending, error, otpExpiry, slugStatus,
    submitAccount, submitOtp, submitOrganization, submitBranch,
    checkSlug, goBack,
  } = useSignup();

  const copy = STEP_COPY[step];

  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: FONT }}>
      {/* ── Branding — يمين ── */}
      <SignupBranding />

      {/* ── Form — يسار ── */}
      <main
        dir="rtl"
        className="flex flex-1 flex-col overflow-y-auto bg-slate-50/60
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-slate-300
          [&::-webkit-scrollbar-thumb:hover]:bg-slate-400"
      >
        {/* Mobile logo */}
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-4 lg:hidden">
          <LogoMark className="h-8 w-8" />
          <span className="text-base font-bold text-slate-900">OpticFlow</span>
        </div>

        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center px-6 py-8 sm:px-10">

          <StepBar current={step} />

          <div className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-8"
            style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px, rgba(53, 55, 81, 0.04) 0px 2px 8px 0px" }}
          >
            {copy && (
              <header className="mb-6">
                <h1 className="text-[22px] font-bold tracking-tight text-slate-900">{copy.title}</h1>
                <p className="mt-1.5 text-[13px] leading-6 text-slate-500">{copy.subtitle}</p>
              </header>
            )}

            {step === "account" && (
              <StepAccount onSubmit={submitAccount} isPending={isPending} error={error} />
            )}
            {step === "otp" && (
              <StepOtp onSubmit={submitOtp} onBack={goBack} isPending={isPending} error={error} expiry={otpExpiry} />
            )}
            {step === "organization" && (
              <StepOrganization
                onSubmit={submitOrganization} onBack={goBack}
                isPending={isPending} error={error}
                slugStatus={slugStatus} onSlugChange={checkSlug}
              />
            )}
            {step === "branch" && (
              <StepBranch onSubmit={submitBranch} onBack={goBack} isPending={isPending} error={error} />
            )}
          </div>

          <p className="mt-6 text-center text-[13px] text-slate-500">
            عندك حساب بالفعل؟{" "}
            <Link to="/admin/login" className="font-semibold text-indigo-600 transition hover:text-indigo-700">
              سجّل دخولك
            </Link>
          </p>

        </div>
      </main>

      {/* ── Branding — يسار (محذوف من هنا) ── */}
    </div>
  );
}