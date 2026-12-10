import { ShoppingCart, Eye, ShieldCheck, BarChart3 } from "lucide-react";

const FEATURES = [
  { label: "نقطة بيع سريعة ومتكاملة", hint: "فواتير في ثوانٍ", icon: ShoppingCart },
  { label: "معلومات العين وإدارة الوصفات", hint: "سجل كامل لكل عميل", icon: Eye },
  { label: "ربط مع شركات التأمين", hint: "مطالبات بدون ورق", icon: ShieldCheck },
  { label: "تقارير مالية لحظية", hint: "أرباحك لحظة بلحظة", icon: BarChart3 },
];

export function SignupBranding() {
  return (
    <aside
      dir="rtl"
      className="relative hidden w-[48%] shrink-0 flex-col justify-between overflow-y-auto px-10 py-6 text-white lg:flex
        [&::-webkit-scrollbar]:w-0"
      style={{
        fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', system-ui, sans-serif",
        background:
          "radial-gradient(120% 80% at 50% 38%, #4f46e5 0%, #3730a3 38%, #1e1b4b 100%)",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap');
        @keyframes of-spin { to { transform: rotate(360deg); } }
        .of-spin { animation: of-spin 90s linear infinite; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .of-spin { animation: none; } }
      `}</style>

      {/* ───── Logo ───── */}
      <header className="relative flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-700 shadow-lg shadow-indigo-950/40">
          <Eye className="h-5 w-5" strokeWidth={2.4} />
        </div>
        <div className="leading-tight">
          <p className="text-[17px] font-bold tracking-tight">OpticFlow</p>
          <p className="text-[11.5px] text-indigo-200">نظام إدارة المحلات البصرية</p>
        </div>
      </header>

      {/* ───── Lens rings + glasses (العنصر المميز) ───── */}
      <div className="relative flex items-center justify-center py-2">
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute h-[330px] w-[330px]"
          aria-hidden="true"
        >
          {/* حلقات العدسة */}
          <circle cx="200" cy="200" r="190" fill="none" stroke="white" strokeOpacity="0.07" />
          <circle cx="200" cy="200" r="150" fill="none" stroke="white" strokeOpacity="0.12" />
          <circle cx="200" cy="200" r="110" fill="white" fillOpacity="0.05" stroke="white" strokeOpacity="0.2" />
          <g className="of-spin">
            <circle
              cx="200"
              cy="200"
              r="170"
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeDasharray="1 11"
              strokeLinecap="round"
            />
            <circle cx="200" cy="30" r="4.5" fill="#c4b5fd" />
          </g>
          {/* علامات التقاطع */}
          <path d="M200 6v18M200 376v18M6 200h18M376 200h18" stroke="white" strokeOpacity="0.25" strokeLinecap="round" />
        </svg>

        <div className="absolute h-32 w-32 rounded-full bg-violet-400/30 blur-3xl" />
        <img
          src="/img/img.png"
          alt="نظارات"
          className="relative w-40 object-contain drop-shadow-[0_24px_30px_rgba(15,10,60,0.55)]"
        />
      </div>

      {/* ───── Headline + features ───── */}
      <div className="relative">
        <h2 className="text-[26px] font-bold leading-[1.3] tracking-tight">
          كل ما يحتاجه محلك البصري
          <span className="block text-indigo-200/70">في مكان واحد</span>
        </h2>
        <p className="mt-2 max-w-[34ch] text-[13px] leading-6 text-indigo-100/75">
          من نقطة البيع إلى التقارير المالية، بدون برامج متفرقة.
        </p>

        <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md">
          {FEATURES.map((f) => (
            <li key={f.label} className="flex items-center gap-3 px-4 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                <f.icon className="h-4 w-4 text-white" strokeWidth={2} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-[13px] font-semibold text-white">{f.label}</p>
                <p className="mt-0.5 text-[11.5px] text-indigo-200/75">{f.hint}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <footer className="relative mt-4 text-[11px] text-indigo-300/70">
        © 2026 OpticFlow. جميع الحقوق محفوظة
      </footer>
    </aside>
  );
}