import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface Props {
  title: string;
  icon: ReactNode;
  badge?: string;
  warn?: boolean;
  defaultOpen?: boolean;
  openWhen?: boolean;
  children: ReactNode;
}

export function Section({ title, icon, badge, warn, defaultOpen = false, openWhen, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (openWhen) setOpen(true);
  }, [openWhen]);

  return (
    <section className="mx-3 mb-2 rounded-xl bg-slate-50/90">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-right transition hover:bg-slate-100/80"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-[0_2px_8px_-2px_rgba(15,23,42,.15)]">
          {icon}
        </span>
        <span className="flex-1 text-[13px] font-bold text-slate-800">{title}</span>
        {warn && <span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,.2)]" aria-label="بيانات ناقصة" />}
        {badge && <span className="max-w-[110px] truncate rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700 shadow-sm">{badge}</span>}
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="space-y-3 px-3 pb-3">{children}</div>}
    </section>
  );
}