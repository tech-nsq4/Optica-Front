import { cn } from "@/shared/lib/utils";

export function EmpToggle({ checked, onChange, label }: {
  checked: boolean; onChange: () => void; label: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <button onClick={onChange} className={cn("relative h-6 w-11 rounded-full transition cursor-pointer shrink-0", checked ? "bg-indigo-600" : "bg-slate-200")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
      </button>
      <span className="text-sm text-slate-700">{label}</span>
    </div>
  );
}
