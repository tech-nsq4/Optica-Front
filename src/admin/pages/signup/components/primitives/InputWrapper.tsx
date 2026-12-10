import type { LucideIcon } from "lucide-react";

export function InputWrapper({ 
  icon: Icon, 
  children 
}: { 
  icon: LucideIcon; 
  children: React.ReactNode 
}) {
  return (
    <div className="relative [&_input]:pr-10">
      {children}
      <Icon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}
