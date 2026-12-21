import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../customersData";

// ─── FieldLabel ───────────────────────────────────────────────────────────────

export function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
      {children}{required && <span className="text-red-500 mr-0.5">*</span>}
    </label>
  );
}

// ─── TextInput ────────────────────────────────────────────────────────────────

export function TextInput({
  value, onChange, placeholder, dir: d = "rtl", disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  dir?: "rtl" | "ltr";
  disabled?: boolean;
}) {
  return (
    <input
      type="text" value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} disabled={disabled} dir={d}
      className={cn(
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition",
        d === "ltr" ? "text-left placeholder:text-slate-300" : "text-right placeholder:text-slate-300",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    />
  );
}

// ─── SimpleSelect ─────────────────────────────────────────────────────────────

export function SimpleSelect<T extends string>({
  value, onChange, options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const label = options.find(o => o.value === value)?.label ?? value;

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 hover:border-indigo-300 hover:bg-white transition cursor-pointer">
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
        <span>{label}</span>
      </button>
      {open && (
        <div className="absolute top-full right-0 left-0 z-20 mt-1 rounded-xl border border-slate-100 bg-white py-1 max-h-48 overflow-y-auto"
          style={{ boxShadow: SHADOW }}>
          {options.map(o => (
            <button key={o.value} type="button"
              onClick={() => { onChange(o.value); setOpen(false); }}
              className={cn(
                "flex w-full items-center justify-between px-4 py-2 text-sm transition cursor-pointer",
                value === o.value ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-700 hover:bg-slate-50"
              )}>
              {value === o.value && <Check className="h-3.5 w-3.5" />}
              <span className="flex-1 text-right">{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <button type="button" onClick={() => onChange(!on)}
        className={cn(
          "relative h-6 w-11 rounded-full transition cursor-pointer shrink-0",
          on ? "bg-indigo-600" : "bg-slate-200"
        )}>
        <span className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
          on ? "translate-x-5" : "translate-x-0.5"
        )} />
      </button>
      <span className="text-sm text-slate-700">{label}</span>
    </div>
  );
}

// ─── Checkbox ─────────────────────────────────────────────────────────────────

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none group">
      <div onClick={() => onChange(!checked)}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
          checked ? "border-indigo-600 bg-indigo-600" : "border-slate-300 group-hover:border-indigo-400"
        )}>
        {checked && <Check className="h-3 w-3 text-white" />}
      </div>
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  );
}

// ─── SectionCard ──────────────────────────────────────────────────────────────

export function SectionCard({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
      <div className="flex gap-8">
        <div className="w-48 shrink-0 text-right">
          <h2 className="text-sm font-bold text-slate-700">{label}</h2>
          {hint && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{hint}</p>}
        </div>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
