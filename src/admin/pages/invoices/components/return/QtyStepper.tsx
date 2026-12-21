import { Minus, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface QtyStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}

export function QtyStepper({
  value,
  min,
  max,
  onChange,
  disabled,
}: QtyStepperProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border",
        disabled ? "border-slate-100 bg-slate-50" : "border-slate-200 bg-white"
      )}
    >
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        className="flex h-8 w-8 items-center justify-center text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={cn(
          "w-8 text-center text-sm font-bold tabular-nums",
          disabled ? "text-slate-300" : "text-slate-800"
        )}
      >
        {value}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        className="flex h-8 w-8 items-center justify-center text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
