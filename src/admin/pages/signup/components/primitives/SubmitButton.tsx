import { ArrowLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function SubmitButton({
  loading,
  label,
  disabled,
  icon: Icon = ArrowLeft,
}: {
  loading: boolean;
  label: string;
  disabled?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="group flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-[15px] font-bold text-white shadow-lg shadow-indigo-300/50 transition hover:shadow-xl hover:shadow-indigo-400/40 hover:brightness-110 active:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:brightness-100"
    >
      {loading ? (
        <svg className="h-4 w-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      ) : (
        <Icon className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
      )}
      {label}
    </button>
  );
}