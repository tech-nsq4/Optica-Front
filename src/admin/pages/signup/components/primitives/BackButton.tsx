import { ArrowRight } from "lucide-react";

export function BackButton({ 
  onClick, 
  className = "" 
}: { 
  onClick: () => void; 
  className?: string 
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40 ${className}`}
    >
      <ArrowRight className="h-4 w-4" />
      رجوع
    </button>
  );
}
