import { Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { STEPS } from "../constants";

export function StepBar({ current }: { current: string }) {
  const idx = STEPS.findIndex((s) => s.key === current);

  return (
    <ol className="mb-4 flex items-start px-1" dir="rtl" aria-label="خطوات التسجيل">
      {STEPS.map((s, i) => {
        const done = i < idx;
        const active = i === idx;

        return (
          <li
            key={s.key}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-start last:flex-none"
          >
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300",
                  done && "bg-indigo-600 text-white",
                  active &&
                    "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-300/60 ring-[3px] ring-indigo-100",
                  !done && !active && "border border-slate-200 bg-white text-slate-400"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[11px] font-semibold transition-colors",
                  active ? "text-slate-900" : done ? "text-slate-600" : "text-slate-400"
                )}
              >
                {s.label}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <div className="relative mx-2 mt-[13px] h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={cn(
                    "absolute inset-y-0 right-0 h-full bg-gradient-to-l from-indigo-600 to-violet-600 transition-all duration-500",
                    i < idx ? "w-full" : "w-0"
                  )}
                />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}