import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function InputWrapper({
  icon: Icon,
  hasError,
  children,
}: {
  icon: LucideIcon;
  hasError?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="group relative [&_input]:pr-12">
      {children}
      <Icon
        className={`pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 transition-colors group-focus-within:text-indigo-600 ${
          hasError ? "text-red-400" : "text-slate-400"
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
