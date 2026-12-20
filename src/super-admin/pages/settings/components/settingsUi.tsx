import { useEffect } from "react";
import { Check, CheckCircle2, AlertCircle, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";

export const INPUT =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50 disabled:text-slate-400";

export function getErrorMessage(err: unknown): string {
  const e = err as {
    response?: { data?: { message?: string; errors?: Record<string, string[]> } };
    message?: string;
  };
  const errors = e?.response?.data?.errors;
  if (errors) {
    const first = Object.values(errors)[0]?.[0];
    if (first) return first;
  }
  return e?.response?.data?.message ?? e?.message ?? "\u062d\u062f\u062b \u062e\u0637\u0623 \u063a\u064a\u0631 \u0645\u062a\u0648\u0642\u0639";
}

export function Section({
  title, sub, icon: Icon, children,
}: {
  title: string; sub?: string; icon?: React.ElementType; children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="flex flex-col md:flex-row">
        <div className="shrink-0 border-b border-slate-100 bg-slate-50/70 p-5 md:w-60 md:border-b-0 md:border-l">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-[18px] w-[18px]" />
              </span>
            )}
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          </div>
          {sub && <p className="mt-2 text-xs leading-relaxed text-slate-400">{sub}</p>}
        </div>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label, hint, children, className,
}: {
  label: string; hint?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-xs font-semibold text-slate-500">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

export function TextInput({
  value, onChange, dir = "rtl", type = "text", placeholder, min, max, disabled, className,
}: {
  value: string; onChange?: (v: string) => void; dir?: "rtl" | "ltr";
  type?: string; placeholder?: string; min?: string | number; max?: string | number;
  disabled?: boolean; className?: string;
}) {
  return (
    <input
      type={type} dir={dir} value={value} min={min} max={max}
      disabled={disabled} placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
      className={cn(INPUT, className)}
    />
  );
}

export function SelectInput({
  value, onChange, options, labels,
}: {
  value: string; onChange: (v: string) => void; options: string[]; labels?: Record<string, string>;
}) {
  const list = options.includes(value) || !value ? options : [value, ...options];
  return (
    <div className="relative">
      <select
        dir="rtl" value={value} onChange={(e) => onChange(e.target.value)}
        className={cn(INPUT, "cursor-pointer appearance-none pl-9")}
      >
        {list.map((o) => (
          <option key={o} value={o}>{labels?.[o] ?? o}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

export function Toggle({
  checked, onChange, label,
}: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  return (
    <button
      type="button" onClick={() => onChange(!checked)}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-slate-50"
    >
      <span className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition",
        checked ? "border-indigo-500 bg-indigo-500" : "border-slate-300 bg-white group-hover:border-indigo-300"
      )}>
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      <span className="text-sm text-slate-600">{label}</span>
    </button>
  );
}

const BADGE = {
  green:  "bg-emerald-50 text-emerald-600",
  indigo: "bg-indigo-50 text-indigo-600",
  slate:  "bg-slate-100 text-slate-500",
  amber:  "bg-amber-50 text-amber-600",
  red:    "bg-red-50 text-red-500",
} as const;

export function StatusBadge({ label, color }: { label: string; color: keyof typeof BADGE }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold", BADGE[color])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}

interface MutationState {
  isPending: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: unknown;
  reset: () => void;
}

export function SaveBar({
  label = "\u062d\u0641\u0638",
  successText = "\u062a\u0645 \u0627\u0644\u062d\u0641\u0638 \u0628\u0646\u062c\u0627\u062d",
  onSave, mutation, localError, disabled,
}: {
  label?: string; successText?: string; onSave: () => void;
  mutation: MutationState; localError?: string; disabled?: boolean;
}) {
  const { isSuccess, reset } = mutation;
  useEffect(() => {
    if (!isSuccess) return;
    const t = setTimeout(reset, 3000);
    return () => clearTimeout(t);
  }, [isSuccess, reset]);

  const errorText = localError || (mutation.isError ? getErrorMessage(mutation.error) : "");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={onSave}
        disabled={mutation.isPending || disabled}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
      >
        {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {label}
      </button>

      {isSuccess && !errorText && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {successText}
        </span>
      )}

      {errorText && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-500">
          <AlertCircle className="h-3.5 w-3.5" />
          {errorText}
        </span>
      )}
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="flex items-center justify-center py-20 text-indigo-500">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  );
}

export function PageError({ error }: { error: unknown }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl bg-white py-16 text-sm text-red-500 ring-1 ring-slate-100">
      <AlertCircle className="h-4 w-4" />
      {getErrorMessage(error)}
    </div>
  );
}
