import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";
import { toSAR } from "@/shared/lib/format";
import type { MrrSeries } from "@/super-admin/services/dashboard.service";

interface Props {
  series: MrrSeries[];
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2 text-right shadow-xl shadow-indigo-100/50">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="text-sm font-bold text-indigo-600">
        {Number(payload[0].value).toLocaleString("en-US")} ر.س
      </p>
    </div>
  );
}

export function RevenueChart({ series }: Props) {
  // حول المبالغ من هللة لريال
  const sarSeries = series.map(s => ({ ...s, amount: toSAR(s.amount) }));

  const last = sarSeries[sarSeries.length - 1];
  const prev = sarSeries[sarSeries.length - 2];
  const lastMonth = last?.label ?? "";

  const change =
    last && prev && prev.amount > 0
      ? Math.round(((last.amount - prev.amount) / prev.amount) * 100)
      : null;
  const up = (change ?? 0) >= 0;

  return (
    <div
      dir="rtl"
      className="flex h-full flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mb-5 flex shrink-0 items-start justify-between gap-3">
        {/* Right: title + amount */}
        <div>
          <h2 className="text-sm font-bold text-slate-800">نمو الإيراد الشهري</h2>
          {last && (
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-slate-800">
                {last.amount.toLocaleString("en-US")}
              </span>
              {change != null && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    up ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
                  }`}
                >
                  {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(change)}%
                </span>
              )}
            </div>
          )}
        </div>

        {/* Left: period badge */}
        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-400 ring-1 ring-slate-100">
          آخر 6 أشهر · ر.س
        </span>
      </div>

      <div className="min-h-[240px] flex-1" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sarSeries} barSize={38} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="barActive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <linearGradient id="barIdle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0e7ff" />
                <stop offset="100%" stopColor="#eef2ff" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="4 4" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#cbd5e1" }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc", radius: 8 }} />
            <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
              {sarSeries.map((d, i) => (
                <Cell key={i} fill={d.label === lastMonth ? "url(#barActive)" : "url(#barIdle)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}