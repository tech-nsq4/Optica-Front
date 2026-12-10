import type { LucideIcon } from "lucide-react";

export function InfoBanner({ 
  icon: Icon, 
  children 
}: { 
  icon: LucideIcon; 
  children: React.ReactNode 
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50/70 px-4 py-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
      <div className="text-[13px] leading-6 text-indigo-900">{children}</div>
    </div>
  );
}
