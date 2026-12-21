import { CheckCircle2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { ORDER_STEPS, STEPPER_LABELS, type OrderStatus } from "..";

interface StepperProps {
  status: OrderStatus;
  onStep: (s: OrderStatus) => void;
  disabled?: boolean;
}

export function Stepper({ status, onStep, disabled }: StepperProps) {
  const activeIdx = ORDER_STEPS.indexOf(status);

  return (
    <div className="flex items-center w-full">
      {ORDER_STEPS.map((step, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;

        return (
          <div key={step} className="flex flex-1 items-center">
            {/* Line before */}
            <div
              className={cn(
                "flex-1 h-0.5 transition-colors",
                i === 0 ? "hidden" : done || active ? "bg-indigo-500" : "bg-slate-200"
              )}
            />

            {/* Step button */}
            <button
              type="button"
              onClick={() => onStep(step)}
              disabled={disabled}
              aria-current={active ? "step" : undefined}
              className="flex flex-col items-center gap-1 px-2 shrink-0 cursor-pointer group disabled:cursor-not-allowed"
            >
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold border-2 transition-all group-enabled:group-hover:scale-110",
                  done
                    ? "border-indigo-500 bg-indigo-500 text-white"
                    : active
                    ? "border-indigo-600 bg-white text-indigo-600 shadow-sm shadow-indigo-100"
                    : "border-slate-200 bg-white text-slate-400 group-enabled:group-hover:border-indigo-300"
                )}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "text-indigo-600"
                    : done
                    ? "text-indigo-400"
                    : "text-slate-400 group-enabled:group-hover:text-slate-600"
                )}
              >
                {STEPPER_LABELS[step]}
              </span>
            </button>

            {/* Line after */}
            <div
              className={cn(
                "flex-1 h-0.5 transition-colors",
                i === ORDER_STEPS.length - 1
                  ? "hidden"
                  : done
                  ? "bg-indigo-500"
                  : "bg-slate-200"
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
