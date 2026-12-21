import { cn } from "@/shared/lib/utils";

interface Props {
  checked:   boolean;
  disabled?: boolean;
  onChange?: () => void;
}

export function RoleCheckbox({ checked, disabled, onChange }: Props) {
  return (
    <div
      onClick={() => !disabled && onChange?.()}
      className={cn(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition",
        disabled
          ? "border-indigo-400 bg-indigo-500 cursor-not-allowed"
          : checked
            ? "border-indigo-600 bg-indigo-600 cursor-pointer"
            : "border-slate-300 hover:border-indigo-400 cursor-pointer bg-white"
      )}>
      {(checked || disabled) && (
        <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 10 8" fill="none">
          <path d="M1 4l3 3 5-6" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
