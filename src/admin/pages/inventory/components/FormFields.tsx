import { cn } from "@/shared/lib/utils";
import { useState, useEffect, useRef } from "react";
import { Check } from "lucide-react";

// ─── Form helpers ─────────────────────────────────────────────────────────────

export function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
      {children}
      {required && <span className="text-red-500 mr-0.5">*</span>}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  dir: d = "rtl",
  disabled,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  dir?: "rtl" | "ltr";
  disabled?: boolean;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      dir={d}
      className={cn(
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none",
        "focus:border-indigo-400 focus:bg-white transition placeholder:text-slate-300",
        d === "ltr" ? "text-left" : "text-right",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    />
  );
}

export function SectionCard({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
  return (
    <div
      className="rounded-2xl bg-white p-6 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex gap-8">
        <div className="w-56 shrink-0 text-right">
          <h2 className="text-sm font-bold text-slate-700 mb-1">{label}</h2>
          {hint && (
            <p className="text-xs text-slate-500 leading-relaxed">{hint}</p>
          )}
        </div>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "اختر…",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const label = options.find(o => o.value === value)?.label ?? "";
  const filtered = q
    ? options.filter(o => o.label.toLowerCase().includes(q.toLowerCase()))
    : options;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setOpen(v => !v);
            setQ("");
          }
        }}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5",
          "text-sm text-slate-700 hover:border-indigo-300 hover:bg-white transition cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <span className={cn(!label && "text-slate-300")}>
          {label || placeholder}
        </span>
        <svg
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform",
            open && "rotate-180"
          )}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {open && (
        <div
          className="absolute top-full right-0 left-0 z-30 mt-1 rounded-xl border border-slate-100 bg-white py-1"
          style={{ boxShadow: SHADOW, maxHeight: 240, overflowY: "auto" }}
        >
          <div className="px-3 py-2">
            <input
              autoFocus
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="بحث…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm outline-none focus:border-indigo-300 text-right"
            />
          </div>
          {filtered.length === 0 && (
            <p className="px-4 py-2 text-xs text-slate-400 text-right">
              لا توجد نتائج
            </p>
          )}
          {filtered.map(o => (
            <button
              key={o.value}
              type="button"
              onClick={() => {
                onChange(o.value);
                setOpen(false);
                setQ("");
              }}
              className={cn(
                "flex w-full items-center justify-between px-4 py-2 text-sm transition cursor-pointer",
                value === o.value
                  ? "bg-indigo-50 text-indigo-600 font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              )}
            >
              {value === o.value && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span className="flex-1 text-right">{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChipSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-xl px-5 py-3 text-sm font-semibold transition cursor-pointer border-2",
            value === o.value
              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
