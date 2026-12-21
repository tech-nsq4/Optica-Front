import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Field({
  label,
  hint,
  optional,
  error,
  children,
}: {
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center gap-2 text-[13px] font-semibold text-slate-700">
        {label}
        {optional && (
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-500">
            اختياري
          </span>
        )}
      </span>
      {children}
      {error
        ? <span role="alert" className="block text-xs font-medium text-red-600">{error}</span>
        : hint
        ? <span className="block text-xs leading-5 text-slate-500">{hint}</span>
        : null}
    </label>
  );
}
