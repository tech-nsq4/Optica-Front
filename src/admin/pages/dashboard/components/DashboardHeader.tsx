import { useNavigate } from "react-router-dom";
import {
  Plus, Eye, Glasses, CalendarCheck, FileCheck2, TrendingUp, TrendingDown, Minus, ArrowUpLeft,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { CURRENCY, greetingText, focusRing, moneyFromHalalas } from "./shared";
import { usePermissions } from "@/admin/hooks/usePermissions";
import type { DashboardData } from "@/admin/services/dashboard.service";

const COMPARISON_LABELS: Record<string, string> = {
  same_day_last_week: "مقارنة بنفس اليوم الأسبوع الماضي",
  yesterday:          "مقارنة بالأمس",
  last_week:          "مقارنة بالأسبوع الماضي",
  last_month:         "مقارنة بالشهر الماضي",
  last_year:          "مقارنة بالعام الماضي",
};

function translateLabel(label: string | undefined): string {
  if (!label) return "";
  return COMPARISON_LABELS[label] ?? label;
}

function StatCard({
  label, value, sub, warn, color, icon: Icon, onClick,
}: {
  label: string;
  value: number;
  sub: string;
  warn?: boolean;
  color: string;
  icon: LucideIcon;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-3xl bg-gradient-to-bl p-5 text-start text-white shadow-xl",
        color,
        onClick && cn("cursor-pointer transition hover:-translate-y-1 hover:shadow-2xl", focusRing)
      )}
    >
      <Icon className="absolute -bottom-5 -left-4 h-32 w-32 text-white/15" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-white/90">{label}</p>
          {onClick && <ArrowUpLeft className="h-5 w-5 text-white/80" aria-hidden="true" />}
        </div>
        <p className="mt-3 text-5xl font-extrabold tabular-nums">{value}</p>
        <p className={cn(
          "mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold",
          warn ? "bg-white text-rose-600" : "bg-black/15"
        )}>
          {sub}
        </p>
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
  const permissions = usePermissions();
  const canSell = permissions.includes("*") || permissions.includes("sales.create");
  const canExam = permissions.includes("*") || permissions.includes("prescriptions.create");
  const { greeting, kpis } = data;
  const { sales_today: sales, orders, appointments_today: appts, zatca } = kpis;
  const total30d = data.branches.reduce((sum, b) => sum + b.total_30d, 0);
  const change = sales.change_percent;
  const ChangeIcon = change == null || change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown;

  const dateLabel =
    greeting.date_label ||
    new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
      timeZone: "Asia/Riyadh",
    }).format(new Date());

  const apptSub = [
    `${appts.booked} قادمة`,
    `${appts.done} مكتملة`,
    appts.noshow > 0 ? `${appts.noshow} لم يحضر` : null,
  ].filter(Boolean).join("، ");

  return (
    <section>
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 pb-24 pt-7 text-white sm:px-9">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{greetingText()}، {greeting.user_name}</h1>
            <p className="mt-2 text-sm text-indigo-200">{dateLabel}، {greeting.branch_name}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canExam && (
              <button type="button" onClick={onNewExam} className={cn("flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold ring-1 ring-white/20 transition hover:bg-white/20", focusRing)}>
                <Eye className="h-4 w-4" aria-hidden="true" />
                فحص جديد
              </button>
            )}
            {canSell && (
              <button type="button" onClick={onNewInvoice} className={cn("flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50", focusRing)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                فاتورة جديدة
              </button>
            )}
          </div>
        </div>

        <div className="relative mt-8">
          <p className="text-sm text-indigo-200">إجمالي مبيعات آخر 30 يوماً</p>
          <p className="mt-1 text-4xl font-extrabold tabular-nums sm:text-6xl">
            {moneyFromHalalas(total30d)} <span className="text-lg font-semibold text-indigo-200">{CURRENCY}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/10 px-3 py-1.5">{greeting.sales_today_count} عملية بيع اليوم</span>
            {change != null && (
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5", change < 0 ? "bg-rose-500/30" : "bg-emerald-400/25")}>
                <ChangeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                مبيعات اليوم {Math.abs(change)}% {translateLabel(sales.comparison_label)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="relative -mt-14 grid grid-cols-1 gap-4 px-3 sm:px-6 md:grid-cols-3">
        <StatCard
          color="from-emerald-500 to-teal-700"
          icon={Glasses}
          label="نظارات قيد التنفيذ"
          value={orders.open}
          sub={orders.late > 0 ? `${orders.late} متأخرة` : `${orders.ready} جاهزة للتسليم`}
          warn={orders.late > 0}
          onClick={() => navigate("/orders")}
        />
        <StatCard
          color="from-amber-500 to-orange-600"
          icon={CalendarCheck}
          label="مواعيد الفحص اليوم"
          value={appts.total}
          sub={apptSub}
          onClick={() => navigate("/appointments")}
        />
        <StatCard
          color="from-violet-500 to-purple-800"
          icon={FileCheck2}
          label="فواتير زاتكا المعلقة"
          value={zatca.pending}
          sub={zatca.failed > 0 ? `${zatca.failed} مرفوضة` : "لا توجد مرفوضة"}
          warn={zatca.failed > 0}
        />
      </div>
    </section>
  );
}