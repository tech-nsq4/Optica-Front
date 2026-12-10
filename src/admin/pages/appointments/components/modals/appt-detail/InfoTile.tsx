import { Calendar } from "lucide-react";

interface Props {
  label: string;
  Icon: typeof Calendar;
  value: string;
}

export function InfoTile({ label, Icon, value }: Props) {
  return (
    <div className="rounded-xl border border-slate-100 px-3 py-2.5 text-right">
      <p className="mb-1 text-[10px] font-semibold text-slate-400">{label}</p>
      <div className="flex items-center justify-start gap-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
        <span className="text-sm font-semibold text-slate-700">{value}</span>
      </div>
    </div>
  );
}
