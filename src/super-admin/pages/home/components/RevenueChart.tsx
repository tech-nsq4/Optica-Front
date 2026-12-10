import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { MrrSeries } from "@/super-admin/services/dashboard.service";

interface Props {
  series: MrrSeries[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-100 bg-white px-3 py-2 shadow-lg text-right">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="text-sm font-bold text-indigo-600">{Number(payload[0].value).toLocaleString("en-US")} ر.س</p>
    </div>
  );
}

export function RevenueChart({ series }: Props) {
  const lastMonth = series[series.length - 1]?.label ?? "";

  return (
    <div className="card p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5 shrink-0">
        <span className="text-xs text-slate-400">آخر 6 أشهر · ر.س</span>
        <h2 className="text-sm font-bold text-slate-700">نمو الإيراد الشهري</h2>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} barSize={40} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#cbd5e1" }} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc", radius: 6 }} />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              {series.map((d, i) => (
                <Cell key={i} fill={d.label === lastMonth ? "#6366f1" : "#e2e8f0"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
