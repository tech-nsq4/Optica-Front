import { cn } from "@/shared/lib/utils";

interface FieldProps {
  label: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Field({ label, value, onChange, placeholder, required, hint, readOnly, disabled, className }: FieldProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <label className="block text-xs font-medium text-slate-500 text-right">
        {label}{required && <span className="text-red-500 mr-0.5">*</span>}
      </label>
      <input
        type="text" 
        readOnly={readOnly} 
        disabled={disabled}
        value={value ?? ""}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition text-right",
          (readOnly || disabled) ? "bg-slate-50 text-slate-400 cursor-not-allowed" : "bg-white hover:border-slate-300 focus:border-indigo-400"
        )}
      />
      {hint && <p className="text-[11px] text-slate-400 text-right">{hint}</p>}
    </div>
  );
}
