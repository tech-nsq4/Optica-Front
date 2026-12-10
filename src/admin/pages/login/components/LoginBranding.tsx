import { CalendarCheck, TrendingUp, Loader2, type LucideIcon } from "lucide-react";

interface LoginBrandingProps {
  features: Array<{ icon: LucideIcon; label: string }>;
  previewData: {
    loading: boolean;
    salesChangePercent: number;
    nextAppointment: { type: string; time: string } | null;
  };
  LogoMark: React.ComponentType<{ className?: string }>;
}

export function LoginBranding({ features, previewData, LogoMark }: LoginBrandingProps) {
  return (
    <aside
      className="hidden lg:flex w-[48%] relative overflow-hidden flex-col justify-between p-8 xl:p-10 text-white"
      style={{ background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 50%, #1e1b4b 100%)" }}
    >
      {/* Background effects */}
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

      {/* Logo */}
      <div className="relative flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
          <LogoMark className="h-5 w-5" />
        </div>
        <span className="text-lg font-semibold tracking-tight">OpticFlow</span>
      </div>

      {/* Headline + preview */}
      <div className="relative max-w-md">
        <h2 className="text-[38px] font-bold leading-[1.25]">لوحة إدارة المحل</h2>
        <p className="mt-3 text-sm leading-7 text-indigo-100/90">
          أدر عمليات محلك اليومية بكل سهولة، من المبيعات والمواعيد حتى المخزون والتقارير.
        </p>

        <div aria-hidden="true" className="relative mt-6 h-[150px]">
          {previewData.loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-white/60" />
            </div>
          ) : (
            <>
              {/* Sales Card */}
              <div className="of-float absolute right-0 top-0 w-[230px] rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <TrendingUp className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs text-indigo-200">مبيعات اليوم</p>
                    <p className="text-xl font-bold leading-tight">
                      {previewData.salesChangePercent > 0 ? '+' : ''}{previewData.salesChangePercent}%
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex h-7 items-end gap-1.5">
                  {[35, 55, 40, 70, 50, 85, 65].map((h, i) => (
                    <span key={i} style={{ height: `${h}%` }} className="flex-1 rounded-sm bg-gradient-to-t from-indigo-300/30 to-white/80" />
                  ))}
                </div>
              </div>

              {/* Appointment Card */}
              <div className="of-float-2 absolute bottom-0 left-0 w-[215px] rounded-2xl border border-white/20 bg-white/15 p-3 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
                {previewData.nextAppointment ? (
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600">
                      <CalendarCheck className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{previewData.nextAppointment.type}</p>
                      <p className="text-xs text-indigo-200">{previewData.nextAppointment.time}</p>
                    </div>
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/25" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600">
                      <CalendarCheck className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">لا توجد مواعيد</p>
                      <p className="text-xs text-indigo-200">اليوم</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Features list */}
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2.5">
          {features.map((f) => (
            <li key={f.label} className="flex items-center gap-2.5 text-sm text-indigo-50">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                <f.icon className="h-4 w-4" aria-hidden="true" />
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
