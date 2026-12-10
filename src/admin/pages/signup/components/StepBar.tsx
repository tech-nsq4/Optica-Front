import { Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { STEPS } from "../constants";

export function StepBar({ current }: { current: string }) {
  const idx = STEPS.findIndex((s) => s.key === current);

  return (
    <ol className="mb-5 flex items-start" dir="rtl" aria-label="خطوات التسجيل">
      {STEPS.map((s, i) => {
        const done   = i < idx;
        const active = i === idx;

        return (
          <li
            key={s.key}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-start last:flex-none"
          >
            <div className="flex flex-col items-center gap-2">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-semibold transition-all duration-300",
                done   && "bg-indigo-600 text-white",
                active && "bg-indigo-600 text-white ring-4 ring-indigo-100",
                !done && !active && "border border-slate-200 bg-white text-slate-400",
              )}>
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </div>
              <span className={cn(
                "text-[12px] font-medium transition-colors",
                active ? "text-slate-900" : done ? "text-slate-600" : "text-slate-400",
              )}>
                {s.label}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <div className="relative mx-3 mt-4 h-px flex-1 bg-slate-200">
                <div className={cn(
                  "absolute inset-y-0 right-0 h-full bg-indigo-600 transition-all duration-500",
                  i < idx ? "w-full" : "w-0",
                )} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}