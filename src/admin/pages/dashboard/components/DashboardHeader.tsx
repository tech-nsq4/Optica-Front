import { Plus, Eye } from "lucide-react";
import { DASHBOARD_SHADOW } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { CURRENCY, dateStr, greetingText, focusRing, moneyFromHalalas } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });


type Tone = "indigo" | "emerald" | "amber" | "slate";

const TONE: Record<Tone, { box: string; value: string; sub: string }> = {
  indigo:  { box: "border-indigo-100  bg-indigo-50/70",  value: "text-indigo-700",  sub: "text-indigo-500"  },
  emerald: { box: "border-emerald-100 bg-emerald-50/70", value: "text-emerald-700", sub: "text-emerald-600" },
  amber:   { box: "border-amber-100   bg-amber-50/70",   value: "text-amber-700",   sub: "text-amber-600"   },
  slate:   { box: "border-slate-200   bg-slate-50",      value: "text-slate-800",   sub: "text-slate-500"   },
};

function StatCard({
  label, value, unit, sub, warn, tone,
}: {
  label: string;
  value: string;
  unit?: string;
  sub?:  string;
  warn?: boolean;
  tone:  Tone;
}) {
  const t = TONE[tone];
  return (
    <div className={cn("flex min-h-[132px] flex-col rounded-2xl border px-5 py-4", t.box)}>
      <p className="text-xs font-semibold text-slate-500">{label}</p>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={cn("text-4xl font-bold leading-none tabular-nums", t.value)}>{value}</span>
        {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
      </div>

      {sub && (
        <p className={cn("mt-auto pt-3 text-xs font-medium", warn ? "text-red-500" : t.sub)}>{sub}</p>
      )}
    </div>
  );
}

// ─── Dashboard header ─────────────────────────────────────────────────────────

export function DashboardHeader({
  data,
  onNewInvoice,
  onNewExam,
}: {
  data: DashboardData;
  onNewInvoice: () => void;
  onNewExam: () => void;
}) {
  const { greeting, kpis } = data;

  const sales  = kpis.sales_today;
  const orders = kpis.orders;
  const appts  = kpis.appointments_today;
  const zatca  = kpis.zatca;

  const last14Total = (data.sales_series ?? []).reduce((sum, p) => sum + p.total, 0);

  return (
    <section
      className="rounded-2xl border border-slate-200/70 bg-white px-6 py-5"
      style={{ boxShadow: DASHBOARD_SHADOW }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs text-slate-500">{dateStr}</p>
          <h1 className="text-2xl font-semibold text-slate-900">
            {greetingText()}، {greeting.user_name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {greeting.branch_name} · {greeting.sales_today_count} عملية بيع اليوم حتى الآن
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onNewExam}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95",
              focusRing,
            )}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            فحص جديد
          </button>
          <button
            type="button"
            onClick={onNewInvoice}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 active:scale-95",
              focusRing,
            )}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            فاتورة جديدة
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          tone="indigo"
          label="إجمالي المبيعات"
          value={moneyFromHalalas(last14Total)}
          unit={CURRENCY}
          sub={`اليوم ${moneyFromHalalas(sales.amount)} ${CURRENCY}`}
        />
        <StatCard
          tone="emerald"
          label="نظارات قيد التنفيذ"
          value={String(orders.open)}
          sub={orders.late > 0 ? `${orders.late} متأخرة` : undefined}
          warn={orders.late > 0}
        />
        <StatCard
          tone="amber"
          label="مواعيد الفحص اليوم"
          value={String(appts.total)}
          sub={`${appts.booked} قادمة · ${appts.done} مكتملة`}
        />
        <StatCard
          tone="slate"
          label="فواتير زاتكا المعلقة"
          value={String(zatca.pending)}
          sub={zatca.failed > 0 ? `${zatca.failed} مرفوضة` : undefined}
          warn={zatca.failed > 0}
        />
      </div>
    </section>
  );
}