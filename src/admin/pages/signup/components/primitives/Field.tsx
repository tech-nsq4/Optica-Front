import type { LucideIcon } from "lucide-react";

export function Field({
  label, 
  hint, 
  optional, 
  children,
}: {
  label:     string;
  hint?:     string;
  optional?: boolean;
  icon?:     LucideIcon; // للتوافق مع الاستخدام القديم
  children:  React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-[13px] font-semibold text-slate-700">
        {label}
        {optional && (
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-500">
            اختياري
          </span>
        )}
      </label>
      {children}
      {hint && <p className="text-[12px] leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}
