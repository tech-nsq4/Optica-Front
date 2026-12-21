import { Clock } from "lucide-react";

interface Props { date?: string; late?: number; }

export function ExamDateCell({ date, late }: Props) {
  if (!date) return <span className="text-xs text-slate-300">—</span>;

  if (late && late > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 border border-amber-200">
        <Clock className="h-3 w-3" />
        متأخر {late} يوم
      </span>
    );
  }

  return <span className="text-xs text-slate-600">{date}</span>;
}
