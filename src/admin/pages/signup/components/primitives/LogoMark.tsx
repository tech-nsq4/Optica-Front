export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="lm-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7c3aed" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#lm-grad)" />
      <circle cx="16" cy="16" r="6" stroke="white" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="2.2" fill="white" />
      <path d="M16 5.5v3M16 23.5v3M5.5 16h3M23.5 16h3" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}