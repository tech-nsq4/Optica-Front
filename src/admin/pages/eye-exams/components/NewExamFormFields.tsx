import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { timeZoneForApiValue } from "@/shared/utils/date";
import { SHADOW } from "../eyeExamsData";
import type { Customer } from "@/admin/services/prescriptions.service";

// ─── SelField ─────────────────────────────────────────────────────────────────

export function SelField<T extends string>({
  label,
  value,
  onChange,
  options,
  required,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const lbl = options.find((o) => o.value === value)?.label ?? value;

  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
        {label}
        {required && <span className="text-red-500 mr-0.5">*</span>}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 font-medium hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition cursor-pointer"
        >
          <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
          <span className="truncate">{lbl}</span>
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
            <div className="absolute top-full right-0 left-0 z-30 mt-2 rounded-xl border border-slate-200 bg-white py-1 max-h-56 overflow-y-auto shadow-lg">
              {options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-2.5 text-sm transition cursor-pointer",
                    value === o.value ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {value === o.value && <Check className="h-4 w-4" />}
                  <span className="flex-1 text-right truncate">{o.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── CustomerInfoCard ─────────────────────────────────────────────────────────

export function CustomerInfoCard({ customer }: { customer: Customer }) {
  const age = customer.birth_date
    ? Math.floor((Date.now() - new Date(customer.birth_date).getTime()) / 31557600000)
    : null;

  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
      <h3 className="text-base font-bold text-slate-800 mb-4 text-right">العميل</h3>
      <div className="space-y-3 text-right">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-400 uppercase">الاسم</span>
          <span className="text-sm font-bold text-slate-800">{customer.name}</span>
        </div>
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-400 uppercase">الجوال</span>
          <span className="text-sm font-mono font-medium text-slate-700" dir="ltr">
            {customer.phone}
          </span>
        </div>
        {age && (
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <span className="text-xs font-semibold text-slate-400 uppercase">العمر</span>
            <span className="text-sm font-medium text-slate-700">{age} سنة</span>
          </div>
        )}
        {customer.last_exam_at && (
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-400 uppercase">آخر فحص</span>
            <span className="text-sm font-medium text-slate-600">
              {new Date(customer.last_exam_at).toLocaleDateString("ar-SA", {
                timeZone: timeZoneForApiValue(customer.last_exam_at),
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
