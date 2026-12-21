import { useState, useEffect, useRef } from "react";
import { Clock, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SCROLL } from "./styles";

interface Props {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  disabled?: boolean;
}

function formatTimeTo12Hour(time: string): { display: string; hour: string; minute: string; period: string } {
  const [hour24, minute] = time.split(":");
  const h = parseInt(hour24);
  const period = h >= 12 ? "م" : "ص";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  
  return {
    display: `${String(hour12).padStart(2, "0")}:${minute} ${period}`,
    hour: String(hour12).padStart(2, "0"),
    minute,
    period
  };
}

export function TimePicker({ value, onChange, options, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && listRef.current) {
      const selectedIndex = options.findIndex(t => t === value);
      if (selectedIndex >= 0) {
        const itemHeight = 44;
        listRef.current.scrollTop = selectedIndex * itemHeight - 88;
      }
    }
  }, [open, value, options]);

  const displayValue = value ? formatTimeTo12Hour(value).display : "اختر الوقت";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(v => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition cursor-pointer",
          open ? "border-indigo-400 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300",
          "focus-visible:border-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-100",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        )}
      >
        <span className={cn("font-medium text-sm", value ? "text-slate-700" : "text-slate-400")}>
          {displayValue}
        </span>
        <Clock className={cn("h-4 w-4 shrink-0 text-slate-400")} />
      </button>

      {open && (
        <div
          ref={listRef}
          className={cn(
            "absolute inset-x-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10",
            SCROLL
          )}
          dir="rtl"
        >
          {options.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">لا توجد أوقات متاحة</p>
          ) : (
            options.map((time) => {
              const isSel = time === value;
              const { hour, minute, period } = formatTimeTo12Hour(time);
              
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    onChange(time);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition cursor-pointer",
                    isSel
                      ? "bg-indigo-600 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <span className="font-medium tabular-nums">
                    {hour}:{minute} {period}
                  </span>
                  
                  {isSel && (
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
