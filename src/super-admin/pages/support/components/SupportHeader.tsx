import { LifeBuoy } from "lucide-react";
import type { TicketCounts } from "@/super-admin/services/support.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  counts?: TicketCounts;
  loading?: boolean;
  children?: React.ReactNode;
}

interface StatProps {
  label: string;
  count: number | undefined;
  dot: string;
  loading?: boolean;
}

function Stat({ label, count, dot, loading }: StatProps) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2 ring-1 ring-slate-100">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      <div>
        <p className="text-base font-extrabold leading-none text-slate-800">
          {loading || count === undefined ? (
            <span className="inline-block h-4 w-5 animate-pulse rounded bg-slate-200" />
          ) : (
            count
          )}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function SupportHeader({ counts, loading, children }: Props) {
  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <LifeBuoy className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">الدعم الفني</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            التذاكر التي ترسلها المحلات من داخل النظام (زر «مساعدة»)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Stat label="مفتوحة" count={counts?.open} dot="bg-orange-400" loading={loading} />
        <Stat label="بانتظار المحل" count={counts?.waiting_shop} dot="bg-amber-400" loading={loading} />
        <Stat label="مغلقة" count={counts?.closed} dot="bg-slate-300" loading={loading} />
        {children}
      </div>
    </div>
  );
}