import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../../employeesData";

export function EmpSelect({ value, options, onChange }: {
  value: string; options: string[]; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 hover:border-indigo-300 transition cursor-pointer">
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
        <span>{value}</span>
      </button>
      {open && (
        <div className="absolute top-full right-0 left-0 z-20 mt-1 rounded-xl border border-slate-100 bg-white py-1 max-h-48 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full" style={{ boxShadow: SHADOW }}>
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              className={cn("flex w-full items-center justify-between px-4 py-2 text-sm transition cursor-pointer text-right", opt === value ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-700 hover:bg-slate-50")}>
              {opt === value && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span className="flex-1">{opt}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
