import { ArrowLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function SubmitButton({ 
  loading, 
  label, 
  disabled, 
  icon: Icon = ArrowLeft 
}: {
  loading:   boolean;
  label:     string;
  disabled?: boolean;
  icon?:     LucideIcon;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-[14px] font-semibold text-white shadow-sm shadow-indigo-900/20 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-300 disabled:shadow-none"
    >
      {label}
      {loading ? (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      ) : (
        <Icon className="h-4 w-4" />
      )}
    </button>
  );
}
