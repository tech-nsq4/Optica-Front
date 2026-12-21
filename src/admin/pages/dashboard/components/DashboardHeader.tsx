import { useNavigate } from "react-router-dom";
import {
  Plus, Eye, Wallet, Glasses, CalendarCheck, FileCheck2, TrendingUp, TrendingDown, Minus,
  type LucideIcon,
} from "lucide-react";
import { DASHBOARD_SHADOW } from "./adminDashboardData";
import { cn } from "@/shared/lib/utils";
import { CURRENCY, greetingText, focusRing, moneyFromHalalas } from "./shared";
import type { DashboardData } from "@/admin/services/dashboard.service";

type Tone = "indigo" | "emerald" | "amber" | "slate";

const TONE: Record<Tone, { icon: string; pill: string }> = {
  indigo:  { icon: "bg-indigo-50 text-indigo-600",   pill: "bg-indigo-50 text-indigo-600" },
  emerald: { icon: "bg-emerald-50 text-emerald-600", pill: "bg-emerald-50 text-emerald-600" },
  amber:   { icon: "bg-amber-50 text-amber-600",     pill: "bg-amber-50 text-amber-600" },
  slate:   { icon: "bg-slate-100 text-slate-500",    pill: "bg-slate-100 text-slate-600" },
};

function Delta({ value }: { value: number }) {
  const dir = value > 0 ? "up" : value < 0 ? "down" : "flat";
  const Icon = dir === "up" ? TrendingUp : dir === "down" ? TrendingDown : Minus;
  const color =
    dir === "up"
      ? "bg-emerald-50 text-emerald-600"
      : dir === "down"
        ? "bg-red-50 text-red-500"
        : "bg-slate-100 text-slate-500";
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums", color)}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {Math.abs(value)}%
    </span>
  );
}

function StatCard({
  label, value, unit, sub, delta, warn, tone, icon: Icon, onClick,
}: {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  delta?: number | null;
  warn?: boolean;
  tone: Tone;
  icon: LucideIcon;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  const t = TONE[tone];

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex h-full min-h-[168px] flex-col gap-4 rounded-2xl bg-white p-5 text-start ring-1 ring-slate-100",
        onClick && cn("cursor-pointer transition hover:-translate-y-0.5", focusRing)
      )}
      style={{ boxShadow: DASHBOARD_SHADOW }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", t.icon)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <div className="flex items-end gap-2" dir="rtl">
        <span className="text-4xl font-extrabold leading-none tracking-tight tabular-nums text-slate-800">
          {value}
        </span>
        {unit && <span className="pb-1 text-xs font-semibold text-slate-400">{unit}</span>}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2">
        {delta != null && <Delta value={delta} />}
        {sub && (
          <span
            className={cn(
              "truncate rounded-full px-2.5 py-1 text-[11px] font-semibold",
              warn ? "bg-red-50 text-red-500" : t.pill
            )}
          >
            {sub}
          </span>
        )}
      </div>
    </Tag>
  );
}

export function DashboardHeader({
  data,
  onNewInvoice,
  onNewExam,
}: {
  data: DashboardData;
  onNewInvoice: () => void;
  onNewExam: () => void;
}) {
  const navigate = useNavigate();
  const { greeting, kpis } = data;
  const sales = kpis.sales_today;
  const totalBranchesAmount = data.branches.reduce((sum, b) => sum + b.total_30d, 0);
  const orders = kpis.orders;
  const appts = kpis.appointments_today;
  const zatca = kpis.zatca;

  const dateLabel =
    greeting.date_label ||
    new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    }).format(new Date());

  const salesSub =
    sales.change_percent != null
      ? sales.comparison_label
      : `${greeting.sales_today_count} عملية بيع`;

  const apptSub = [
    `${appts.booked} قادمة`,
    `${appts.done} مكتملة`,
    appts.noshow > 0 ? `${appts.noshow} لم يحضر` : null,
  ].filter(Boolean).join(" · ");

  return (
    <section className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100"
        style={{ boxShadow: DASHBOARD_SHADOW }}
      >
        <div>
          <p className="text-xs text-slate-400">{dateLabel}</p>
          <h1 className="mt-0.5 text-xl font-extrabold text-slate-800">
            {greetingText()}، {greeting.user_name}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {greeting.branch_name} · {greeting.sales_today_count} عملية بيع اليوم حتى الآن
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNewExam}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-600 active:scale-95",
              focusRing
            )}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            فحص جديد
          </button>
          <button
            type="button"
            onClick={onNewInvoice}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95",
              focusRing
            )}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            فاتورة جديدة
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          tone="indigo"
          icon={Wallet}
          label="إجمالي المبيعات"
          value={moneyFromHalalas(totalBranchesAmount)}
          unit={CURRENCY}
          delta={sales.change_percent}
          sub={salesSub}
        />
        <StatCard
          tone="emerald"
          icon={Glasses}
          label="نظارات قيد التنفيذ"
          value={String(orders.open)}
          sub={orders.late > 0 ? `${orders.late} متأخرة` : `${orders.ready} جاهزة للتسليم`}
          warn={orders.late > 0}
          onClick={() => navigate("/orders")}
        />
        <StatCard
          tone="amber"
          icon={CalendarCheck}
          label="مواعيد الفحص اليوم"
          value={String(appts.total)}
          sub={apptSub}
          onClick={() => navigate("/appointments")}
        />
        <StatCard
          tone="slate"
          icon={FileCheck2}
          label="فواتير زاتكا المعلقة"
          value={String(zatca.pending)}
          sub={zatca.failed > 0 ? `${zatca.failed} مرفوضة` : "لا توجد مرفوضة"}
          warn={zatca.failed > 0}
        />
      </div>
    </section>
  );
}