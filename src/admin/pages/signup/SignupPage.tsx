import { Link } from "react-router-dom";
import { useSignup } from "@/admin/hooks/useSignup";
import { FONT } from "./constants";
import { LogoMark } from "./components/primitives";
import { StepBar } from "./components/StepBar";
import { StepAccount, StepOtp, StepOrganization, StepBranch } from "./components/steps";
import { SignupBranding } from "./components/SignupBranding";

const STEP_COPY: Record<string, { title: string; subtitle: string }> = {
  account: { title: "أنشئ حسابك", subtitle: "ابدأ ببياناتك الشخصية، وهتكمل باقي الإعداد في خطوات بسيطة." },
  otp: { title: "تحقق من رقم جوالك", subtitle: "أدخل الرمز المرسل إليك لتأكيد الحساب." },
  organization: { title: "بيانات المنشأة", subtitle: "عرّفنا بمحلك لنجهّز لك النظام." },
  branch: { title: "الفرع الرئيسي", subtitle: "آخر خطوة قبل ما تبدأ." },
};

export function SignupPage() {
  const {
    step, isPending, error, otpExpiry, slugStatus,
    submitAccount, submitOtp, submitOrganization, submitBranch,
    checkSlug, goBack,
  } = useSignup();

  const copy = STEP_COPY[step];

  return (
    <div className="flex min-h-screen bg-white lg:h-screen lg:overflow-hidden" style={{ fontFamily: FONT }}>
      <SignupBranding />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-gradient-to-br from-indigo-100/70 via-violet-50/60 to-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
        </div>

        <main
          dir="rtl"
          className="relative flex flex-1 flex-col overflow-y-auto [&::-webkit-scrollbar]:w-0"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="flex items-center gap-3 border-b border-slate-200/70 bg-white/80 px-6 py-4 backdrop-blur lg:hidden">
            <LogoMark className="h-9 w-9" />
            <span dir="ltr" className="text-base font-bold text-slate-900">OpticFlow</span>
          </div>

          <div className="mx-auto my-auto w-full max-w-[500px] px-5 py-8 sm:px-8">
            <StepBar current={step} />

            <div className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_30px_80px_-30px_rgba(79,70,229,0.35)] sm:p-8">
              {copy && (
                <header className="mb-6">
                  <h1 className="text-2xl font-extrabold leading-tight text-slate-900">{copy.title}</h1>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500">{copy.subtitle}</p>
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

            <p className="mt-5 text-center text-sm text-slate-500">
              عندك حساب بالفعل؟{" "}
              <Link to="/login" className="font-bold text-indigo-600 underline-offset-4 hover:underline">
                سجّل دخولك
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}