import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (a: { describedBy?: string; invalid: boolean }) => ReactNode;
};

export function Field({ id, label, error, hint, children }: FieldProps) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children({ describedBy, invalid: !!error })}
      {error ? (
        <p id={`${id}-err`} className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-[13px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}