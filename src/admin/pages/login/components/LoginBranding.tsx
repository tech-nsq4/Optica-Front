import type { ComponentType } from "react";

interface LoginBrandingProps {
  LogoMark: ComponentType<{ className?: string }>;
}

const CX = 500;
const CY = 500;

export function LoginBranding({ LogoMark }: LoginBrandingProps) {
  return (
    <aside
      className="relative hidden w-1/2 flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14"
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, #3a3790 0%, #2a2675 38%, #1b1752 75%, #131040 100%)",
        fontFamily: "'Careem', system-ui, sans-serif",
      }}
    >
      <style>{`
        @keyframes of-spin { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: no-preference) {
          .of-spin { animation: of-spin 160s linear infinite; transform-origin: 500px 500px; }
        }
      `}</style>

      {/* Lens artwork */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="of-arc-a" x1="0.9" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="0.35" stopColor="#60a5fa" />
            <stop offset="1" stopColor="#c084fc" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="of-arc-b" x1="0.9" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#818cf8" stopOpacity="0.9" />
            <stop offset="1" stopColor="#c084fc" stopOpacity="0.1" />
          </linearGradient>
          <radialGradient id="of-lens" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.03" />
          </radialGradient>
        </defs>

        {/* Outer rings */}
        <circle cx={CX} cy={CY} r="480" stroke="#fff" strokeOpacity="0.08" />
        <g className="of-spin">
          <circle cx={CX} cy={CY} r="440" stroke="#fff" strokeOpacity="0.28" strokeDasharray="2 12" strokeLinecap="round" />
          <circle cx={CX} cy={CY} r="400" stroke="#fff" strokeOpacity="0.14" strokeDasharray="1 9" strokeLinecap="round" />
        </g>

        {/* Gradient arcs */}
        <path d="M598.3 132.9 A380 380 0 0 0 125.8 566" stroke="url(#of-arc-a)" strokeWidth="4" strokeLinecap="round" />
        <path d="M672.5 201.2 A345 345 0 0 0 175.8 618" stroke="url(#of-arc-b)" strokeWidth="2" strokeLinecap="round" />

        {/* Lens */}
        <circle cx={CX} cy={CY} r="235" fill="url(#of-lens)" stroke="#fff" strokeOpacity="0.32" strokeWidth="1.5" />
        <circle cx={CX} cy={CY} r="168" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.22" />
        <path d="M314.2 413.4 A205 205 0 0 1 397.5 322.5" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />

        {/* Crosshair ticks */}
        <g stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5">
          <line x1={CX} y1={CY - 235} x2={CX} y2={CY - 305} />
          <line x1={CX} y1={CY + 235} x2={CX} y2={CY + 305} />
          <line x1={CX - 235} y1={CY} x2={CX - 305} y2={CY} />
          <line x1={CX + 235} y1={CY} x2={CX + 305} y2={CY} />
        </g>
      </svg>

      {/* Logo */}
      <div className="relative flex items-center gap-3.5">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
          <LogoMark className="h-7 w-7" />
        </div>
        <span dir="ltr" className="text-2xl font-semibold tracking-tight">
          OpticFlow
        </span>
      </div>

      {/* Headline */}
      <div className="relative">
        <h2 className="text-5xl font-extrabold leading-[1.35] xl:text-6xl xl:leading-[1.35]">
          محلك كله،
          <br />
          <span className="bg-gradient-to-r from-pink-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
            في مكان واحد.
          </span>
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-9 text-indigo-100/80">
          لوحة إدارة المحل: المبيعات والمواعيد وفحوصات العيون والمخزون والتقارير من مكان واحد.
        </p>
      </div>

      <p className="relative text-sm text-indigo-300">
        <span dir="ltr">© 2026 OpticFlow.</span> جميع الحقوق محفوظة.
      </p>
    </aside>
  );
}