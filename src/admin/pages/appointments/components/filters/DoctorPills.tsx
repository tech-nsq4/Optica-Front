import { cn } from "@/shared/lib/utils";
import type { ApiExaminer } from "@/admin/services/appointments.service";

const PILL_COLORS = [
  "bg-indigo-500", "bg-violet-500", "bg-rose-500",
  "bg-teal-500",   "bg-amber-500",  "bg-cyan-500",
];

interface Props {
  active:    string;
  onChange:  (id: string) => void;
  examiners: ApiExaminer[];
}

export function DoctorPills({ active, onChange, examiners }: Props) {
  const list = examiners.map((e, i) => ({
    id:    String(e.id),
    name:  e.name,
    color: PILL_COLORS[i % PILL_COLORS.length],
  }));

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        onClick={() => onChange("all")}
        className={cn(
          "rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
          active === "all"
            ? "bg-slate-800 text-white shadow-sm"
            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
        )}
      >
        الكل
      </button>
      {list.map(d => (
        <button key={d.id} onClick={() => onChange(d.id)}
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
            active === d.id
              ? `${d.color} text-white shadow-sm`
              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
          )}
        >
          <span className={cn("h-2 w-2 rounded-full shrink-0",
            active === d.id ? "bg-white/60" : d.color
          )} />
          {d.name}
        </button>
      ))}
    </div>
  );
}
