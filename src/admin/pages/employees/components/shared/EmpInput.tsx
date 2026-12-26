import { cn } from "@/shared/lib/utils";

export function EmpInput({ value, onChange, placeholder, dir = "rtl", readOnly, type = "text", autoCapitalize, step, min, max }: {
  value: string; onChange?: (v: string) => void;
  placeholder?: string; dir?: "rtl" | "ltr"; readOnly?: boolean; type?: string;
  autoCapitalize?: string;
  step?: number; min?: number; max?: number;
}) {
  return (
    <input
      type={type} value={value} readOnly={readOnly}
      onChange={e => onChange?.(e.target.value)}
      placeholder={placeholder} dir={dir}
      autoCapitalize={autoCapitalize}
      step={step}
      min={min}
      max={max}
      className={cn(
        "w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition",
        dir === "rtl" ? "text-right" : "text-left",
        readOnly ? "bg-slate-50 text-slate-400 cursor-default" : "bg-white hover:border-slate-300 focus:border-indigo-400"
      )}
    />
  );
}
