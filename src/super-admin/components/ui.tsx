import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X, Check, ChevronDown, Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-slate-100 bg-white", className)} style={{ boxShadow: SHADOW }}>
      {children}
    </div>
  );
}

export function CardHeader({
  icon: Icon, title, action,
}: { icon?: LucideIcon; title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Icon className="h-4 w-4" />
          </span>
        )}
        <h2 className="text-sm font-bold text-slate-800">{title}</h2>
      </div>
      {action}
    </div>
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────

type Variant = "primary" | "secondary" | "danger" | "danger-solid";

const VARIANTS: Record<Variant, string> = {
  primary:        "bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-500",
  secondary:      "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
  danger:         "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100",
  "danger-solid": "bg-red-600 text-white shadow-sm shadow-red-200 hover:bg-red-500",
};

export function Button({
  variant = "secondary", loading, icon: Icon, className, children, disabled, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean; icon?: LucideIcon }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        VARIANTS[variant], className
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

const TONES = {
  indigo:  "bg-indigo-50 text-indigo-600",
  red:     "bg-red-50 text-red-500",
  amber:   "bg-amber-50 text-amber-600",
  emerald: "bg-emerald-50 text-emerald-600",
};

export function Modal({
  title, subtitle, icon: Icon, tone = "indigo", onClose, children, size = "md", scroll = false,
}: {
  title: string; subtitle?: string; icon?: LucideIcon; tone?: keyof typeof TONES;
  onClose: () => void; children: ReactNode; size?: "md" | "lg" | "xl"; scroll?: boolean;
}) {
  const maxW = { md: "max-w-md", lg: "max-w-2xl", xl: "max-w-4xl" }[size];
  const titleId   = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef  = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog   = dialogRef.current;
    const focusable = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) ?? []).filter(el => !el.hasAttribute("disabled"));

    const items = focusable();
    (items.find(el => el.tagName === "INPUT") ?? items[1] ?? items[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeRef.current();
      if (e.key !== "Tab") return;
      const list = focusable();
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };

    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus(); };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn("relative w-full rounded-2xl bg-white", maxW)}
        style={{ boxShadow: "rgba(15, 23, 42, 0.25) 0px 24px 64px -12px" }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONES[tone])}>
                <Icon className="h-5 w-5" />
              </span>
            )}
            <div>
              <h3 id={titleId} className="text-base font-extrabold text-slate-800">{title}</h3>
              {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className={cn("p-5", scroll && "max-h-[65vh] overflow-y-auto")}>{children}</div>
      </div>
    </div>
  );
}

export function ModalFooter({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-row items-center justify-start gap-2">{children}</div>;
}

export function Notice({ tone = "amber", children }: { tone?: "amber" | "red"; children: ReactNode }) {
  return (
    <div className={cn(
      "mb-4 rounded-xl border px-3.5 py-3 text-sm leading-6",
      tone === "amber" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-red-200 bg-red-50 text-red-700"
    )}>
      {children}
    </div>
  );
}

export function ErrorText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{children}</p>;
}

// ─── Field ────────────────────────────────────────────────────────────────────

export function Field({ label, required, children, htmlFor }: {
  label: string; required?: boolean; children: ReactNode; htmlFor?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-500">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100";

// ─── Choice ───────────────────────────────────────────────────────────────────

export function Choice<T extends string>({
  value, onChange, options,
}: {
  value: T; onChange: (v: T) => void;
  options: { id: T; label: string; hint?: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map(o => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "cursor-pointer rounded-xl border px-3 py-2.5 text-right transition",
            value === o.id
              ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
              : "border-slate-200 hover:bg-slate-50"
          )}
        >
          <span className={cn("block text-sm font-bold", value === o.id ? "text-indigo-700" : "text-slate-700")}>{o.label}</span>
          {o.hint && <span className="mt-0.5 block text-[11px] text-slate-400">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

export interface Option { value: string; label: string; hint?: string }

export function Select({ value, onChange, options, placeholder = "اختر", disabled, invalid }: {
  value: string; onChange: (v: string) => void; options: Option[]; placeholder?: string;
  disabled?: boolean; invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find(o => o.value === value);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key  = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key, true); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(o => !o)}
        className={cn(
          "flex w-full cursor-pointer items-center gap-2 rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-50",
          open ? "border-indigo-400 bg-white ring-4 ring-indigo-100" : invalid ? "border-red-300" : "border-slate-200"
        )}
      >
        <span className={cn("flex-1 truncate text-right", current ? "font-medium text-slate-700" : "text-slate-400")}>
          {current?.label ?? placeholder}
        </span>
        {current?.hint && <span className="text-[11px] text-slate-400">{current.hint}</span>}
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && !disabled && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-40 mt-2 max-h-60 w-full overflow-auto rounded-xl border border-slate-100 bg-white p-1.5"
          style={{ boxShadow: "rgba(53, 55, 81, 0.18) 0px 12px 32px -4px" }}
        >
          {options.map(o => {
            const sel = o.value === value;
            return (
              <li key={o.value} role="option" aria-selected={sel}>
                <button
                  type="button"
                  onClick={() => { onChange(o.value); setOpen(false); }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition",
                    sel ? "bg-indigo-50 font-bold text-indigo-700" : "font-medium text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <span>{o.label}</span>
                  <span className="flex items-center gap-2">
                    {o.hint && <span className="text-[11px] font-normal text-slate-400">{o.hint}</span>}
                    {sel && <Check className="h-4 w-4 text-indigo-600" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

export function InfoRow({ icon: Icon, label, children }: { icon?: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="flex items-center gap-2 text-xs font-medium text-slate-400">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        {label}
      </dt>
      <dd className="min-w-0 text-left text-sm font-semibold text-slate-700">{children}</dd>
    </div>
  );
}

export function Ltr({ children }: { children: ReactNode }) {
  return <bdi dir="ltr" className="font-mono">{children}</bdi>;
}
