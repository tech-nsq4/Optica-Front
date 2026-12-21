import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DASHBOARD_SHADOW } from "./adminDashboardData";
import { useAdminSalesSeries } from "@/admin/hooks/useAdminDashboard";
import { cn } from "@/shared/lib/utils";
import { Card, CURRENCY, money, moneyFromHalalas, compact, focusRing } from "./shared";

type Period = "14" | "30" | "90";
const PERIODS: Period[] = ["14", "30", "90"];
const SKELETON_HEIGHTS = [60, 90, 70, 120, 100, 150, 110, 170, 130, 160, 140, 190, 150, 180];

interface ChartTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl border border-slate-100 bg-white px-3 py-2 text-right"
      style={{ boxShadow: DASHBOARD_SHADOW }}
      dir="rtl"
    >
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="text-sm font-bold tabular-nums text-indigo-600">
        {money(payload[0].value)} {CURRENCY}
      </p>
    </div>
  );
}

export function RevenueChart({ initialSeries }: { initialSeries: { date: string; total: number }[] }) {
  const [period, setPeriod] = useState<Period>("14");
  const { data: salesData, isFetching } = useAdminSalesSeries(Number(period));

  const series = salesData?.data.series ?? (period === "14" ? initialSeries : undefined);
  const ready = !!series;
  const total = series?.reduce((sum, p) => sum + p.total, 0) ?? 0;

  const chartData = (series ?? []).map((p) => ({
    date: p.date.slice(5), // MM-DD
    value: p.total / 100, // halalas to riyals
  }));

  return (
    <Card>
      <div className="mb-4 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800">المبيعات اليومية</h2>
          <p className="mt-2 flex items-baseline gap-1.5">
            {ready ? (
              <>
                <span className="text-2xl font-extrabold tabular-nums tracking-tight text-slate-800">
                  {moneyFromHalalas(total)}
                </span>
                <span className="text-xs text-slate-400">{CURRENCY}</span>
              </>
            ) : (
              <span className="h-7 w-32 animate-pulse rounded bg-slate-100" />
            )}
          </p>
          <p className="mt-1 text-xs text-slate-400">إجمالي آخر {period} يوماً</p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-100">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                focusRing,
                period === p
                  ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100"
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              {p} يوم
            </button>
          ))}
        </div>
      </div>

      <div className={cn("min-h-[240px] flex-1 transition-opacity", isFetching && ready && "opacity-60")} dir="ltr">
        {!ready ? (
          <div className="flex h-full animate-pulse items-end gap-2 px-4 pb-4">
            {SKELETON_HEIGHTS.map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-slate-100" style={{ height: h }} />
            ))}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="4 4" />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                minTickGap={24}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={44}
                tick={{ fontSize: 11, fill: "#cbd5e1" }}
                tickFormatter={compact}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#e2e8f0" }} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2.5}
                fill="url(#indigo-gradient)"
                dot={false}
                activeDot={{ r: 5, fill: "#6366f1", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="mt-3 shrink-0 text-center text-[11px] text-slate-400">
        شامل الضريبة وبعد حسم المرتجعات · اليوم حتى الساعة الحالية
      </p>
    </Card>
  );
}