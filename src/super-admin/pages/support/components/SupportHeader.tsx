import type { TicketCounts } from "@/super-admin/services/support.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  counts?: TicketCounts;
  loading?: boolean;
}

export function SupportHeader({ counts, loading }: Props) {
  return (
    <div className="rounded-2xl bg-white px-5 py-4" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الدعم الفني</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            التذاكر التي يرسلها المحلات من داخل النظام (زر «مساعدة»)
          </p>
        </div>

        {/* Counts */}
        <div className="flex items-center gap-4">
          <StatBadge
            label="مفتوحة"
            count={counts?.open}
            color="text-orange-500"
            loading={loading}
          />
          <StatBadge
            label="بانتظار المحل"
            count={counts?.waiting_shop}
            color="text-amber-500"
            loading={loading}
          />
          <StatBadge
            label="مغلقة"
            count={counts?.closed}
            color="text-slate-400"
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}

function StatBadge({
  label,
  count,
  color,
  loading,
}: {
  label: string;
  count: number | undefined;
  color: string;
  loading?: boolean;
}) {
  return (
    <div className="text-center">
      <p className={`text-lg font-bold ${color}`}>
        {loading || count === undefined ? (
          <span className="inline-block h-5 w-6 animate-pulse rounded bg-slate-100" />
        ) : (
          count
        )}
      </p>
      <p className="text-[11px] text-slate-400">{label}</p>
    </div>
  );
}
