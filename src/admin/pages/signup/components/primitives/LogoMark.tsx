export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#4f46e5" />
      <circle cx="16" cy="16" r="5" stroke="white" strokeWidth="2" fill="none" />
      <path d="M16 6v4M16 22v4M6 16h4M22 16h4" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
