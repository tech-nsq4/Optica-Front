import {
  TrendingUp,
  TrendingDown,
  Minus,
  Store,
  FileText,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import { toSAR } from "@/shared/lib/format";
import type { DashboardKpis, DashboardSummary } from "@/super-admin/services/dashboard.service";

interface Props {
  kpis?: DashboardKpis;
  summary?: DashboardSummary;
}

type ToneName = "indigo" | "amber" | "violet" | "rose";

interface Tone {
  bar: string;
  icon: string;
  stroke: string;
  fill: string;
}

interface StatCardData {
  label: string;
  value: string;
  unit: string;
  delta: number | null;
  sub: string;
  icon: LucideIcon;
  tone: ToneName;
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const EMPTY_VALUE = "—";
const CURRENCY = "ر.س";

const TONES: Record<ToneName, Tone> = {
  indigo: { bar: "bg-indigo-500", icon: "bg-indigo-50 text-indigo-600", stroke: "#6366f1", fill: "#eef2ff" },
  amber:  { bar: "bg-amber-400",  icon: "bg-amber-50 text-amber-600",   stroke: "#f59e0b", fill: "#fffbeb" },
  violet: { bar: "bg-violet-500", icon: "bg-violet-50 text-violet-600", stroke: "#8b5cf6", fill: "#f5f3ff" },
  rose:   { bar: "bg-rose-500",   icon: "bg-rose-50 text-rose-600",     stroke: "#f43f5e", fill: "#fff1f2" },
};

const numberFormatter = new Intl.NumberFormat("en-US");
const formatNumber = (n: number) => numberFormatter.format(n);

function buildCards(kpis?: DashboardKpis, summary?: DashboardSummary): StatCardData[] {
  const overdueAmount = toSAR(kpis?.overdue.amount ?? 0);
  const mrrChange = kpis?.mrr.change_percent ?? null;
  const acceptance = kpis?.subscriber_invoices_this_month.zatca_acceptance_percent ?? null;

  const overdueSub = kpis?.overdue.subscribers_count
    ? `${kpis.overdue.subscribers_count} محل · ${kpis.overdue.oldest_days ?? 0} أيام`
    : summary
      ? `${summary.subscribers_count} محل · ${summary.branches_count} فرع`
      : "لا يوجد تأخير";

  return [
    {
      label: "الإيراد الشهري MRR",
      value: kpis ? formatNumber(toSAR(kpis.mrr.amount)) : EMPTY_VALUE,
      unit: CURRENCY,
      delta: mrrChange,
      sub: mrrChange != null ? kpis?.mrr.comparison_label ?? "" : "لا توجد بيانات مقارنة",
      icon: TrendingUp,
      tone: "indigo",
    },
    {
      label: "محلات مدفوعة",
      value: kpis ? String(kpis.paid_subscribers.count) : EMPTY_VALUE,
      unit: "محل",
      delta: null,
      sub: kpis ? `+ ${kpis.paid_subscribers.trial_count} في التجربة` : EMPTY_VALUE,
      icon: Store,
      tone: "amber",
    },
    {
      label: "فواتير هذا الشهر",
      value: kpis ? formatNumber(kpis.subscriber_invoices_this_month.count) : EMPTY_VALUE,
      unit: "فاتورة",
      delta: null,
      sub: acceptance != null ? `قبلتها ${acceptance}% زاتكا` : "لا توجد فواتير بعد",
      icon: FileText,
      tone: "violet",
    },
    {
      label: "مستحقات متأخرة",
      value: kpis ? formatNumber(overdueAmount) : EMPTY_VALUE,
      unit: CURRENCY,
      delta: null,
      sub: overdueSub,
      icon: AlertCircle,
      tone: overdueAmount > 0 ? "rose" : "indigo",
    },
  ];
}

// Decorative wave: shape only, not real data
function Wave({ tone }: { tone: Tone }) {
  const line = "M0 30 C 15 28, 20 14, 35 16 S 60 32, 75 20 S 100 6, 120 10";
  return (
    <svg viewBox="0 0 120 40" className="h-10 w-28" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${line} L120 40 L0 40 Z`} fill={tone.fill} />
      <path d={line} fill="none" stroke={tone.stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Delta({ value }: { value: number }) {
  const direction = value > 0 ? "up" : value < 0 ? "down" : "flat";
  const Icon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  const color =
    direction === "up" ? "text-emerald-600" : direction === "down" ? "text-red-500" : "text-slate-400";

  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${color}`}>
      <Icon className="h-3 w-3" />
      {Math.abs(value)}%
    </span>
  );
}

function StatCard({ label, value, unit, delta, sub, icon: Icon, tone }: StatCardData) {
  const t = TONES[tone];

  return (
    <div
      className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100 transition duration-300 hover:-translate-y-0.5"
      style={{ boxShadow: SHADOW }}
    >
      <div className={`h-1 w-full ${t.bar}`} />

      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="flex-1 text-right text-sm font-semibold text-slate-600">{label}</p>
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.icon}`}>
            <Icon className="h-5 w-5" />
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-2">
          <Wave tone={t} />
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs font-medium text-slate-400">{unit}</span>
            <span className="text-3xl font-extrabold tracking-tight text-slate-800">{value}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
          {delta != null ? <Delta value={delta} /> : <span />}
          <p className="w-full text-right text-xs text-slate-500">{sub}</p>
        </div>
      </div>
    </div>
  );
}

export function StatsCards({ kpis, summary }: Props) {
  const cards = buildCards(kpis, summary);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}