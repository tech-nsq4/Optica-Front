import { Aperture } from "lucide-react";

export function SignupBranding() {
  return (
    <aside
      dir="rtl"
      className="relative hidden w-1/2 shrink-0 overflow-hidden text-white lg:flex"
      style={{
        fontFamily: "'Careem', system-ui, sans-serif",
        background:
          "radial-gradient(ellipse at 50% 35%, #3a3790 0%, #2a2675 38%, #1b1752 75%, #131040 100%)",
      }}
    >
      <style>{`
        @keyframes of-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: no-preference) {
          .of-spin { animation: of-spin 160s linear infinite; transform-origin: 500px 500px; }
        }
      `}</style>

      <div
        className="pointer-events-none absolute left-1/2 top-[40%] h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2"
      >
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" fill="none">
          <defs>
            <linearGradient id="su-arc-a" x1="0.9" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a78bfa" />
              <stop offset="0.35" stopColor="#60a5fa" />
              <stop offset="1" stopColor="#c084fc" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="su-arc-b" x1="0.9" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#818cf8" stopOpacity="0.9" />
              <stop offset="1" stopColor="#c084fc" stopOpacity="0.1" />
            </linearGradient>
            <radialGradient id="su-lens" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
            </radialGradient>
          </defs>

          <circle cx="500" cy="500" r="480" stroke="#fff" strokeOpacity="0.08" />
          <g className="of-spin">
            <circle cx="500" cy="500" r="440" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="2 14" strokeLinecap="round" />
            <circle cx="500" cy="500" r="400" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="1 10" strokeLinecap="round" />
          </g>

          <path d="M598.3 132.9 A380 380 0 0 0 125.8 566" stroke="url(#su-arc-a)" strokeWidth="5" strokeLinecap="round" />
          <path d="M672.5 201.2 A345 345 0 0 0 175.8 618" stroke="url(#su-arc-b)" strokeWidth="3" strokeLinecap="round" />

          <circle cx="500" cy="500" r="235" fill="url(#su-lens)" stroke="#fff" strokeOpacity="0.32" strokeWidth="2" />
          <circle cx="500" cy="500" r="168" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
          <path d="M314.2 413.4 A205 205 0 0 1 397.5 322.5" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />

          <g stroke="#fff" strokeOpacity="0.35" strokeWidth="2">
            <line x1="500" y1="265" x2="500" y2="195" />
            <line x1="500" y1="735" x2="500" y2="805" />
            <line x1="265" y1="500" x2="195" y2="500" />
            <line x1="735" y1="500" x2="805" y2="500" />
          </g>
        </svg>
      </div>

      <div className="relative flex h-full w-full flex-col justify-between px-10 py-8 xl:px-14">
        <header className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
            <Aperture className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <p dir="ltr" className="text-xl font-semibold tracking-tight">OpticFlow</p>
        </header>

        <div>
          <h2 className="text-4xl font-extrabold leading-[1.4] xl:text-5xl xl:leading-[1.4]">
            كل محل بصريات،
            <br />
            <span className="bg-gradient-to-r from-pink-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
              في مكان واحد.
            </span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-8 text-indigo-100/80">
            من نقطة البيع إلى التقارير المالية، بدون برامج متفرقة.
          </p>
        </div>

        <footer className="text-xs text-indigo-300/80">
          <span dir="ltr">© 2026 OpticFlow.</span> جميع الحقوق محفوظة.
        </footer>
      </div>
    </aside>
  );
}