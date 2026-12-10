import { Printer, TrendingDown, TrendingUp } from "lucide-react";
import { SHADOW, type RxRecord } from "../customersData";

export function RxCard({ rx }: { rx: RxRecord }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 p-5" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between mb-4">
        <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 transition cursor-pointer">
          <Printer className="h-3.5 w-3.5" />طباعة الوصفة
        </button>
        <div className="text-right">
          <p className="text-sm font-bold text-slate-800">{rx.date}</p>
          <div className="flex items-center gap-2 justify-end mt-1">
            <span className="text-xs text-slate-500">{rx.doctor}</span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
              {rx.branch}
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-3 py-2 text-xs font-bold text-slate-400 w-12"></th>
              {["SPH","CYL","AXIS","ADD","PRISM","VA"].map(h => (
                <th key={h} className="px-3 py-2 text-xs font-bold text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-50">
              <td className="px-3 py-2.5 text-xs font-bold text-slate-500 text-right">OD</td>
              <td className="px-3 py-2.5 text-sm font-semibold text-slate-700">{rx.odSph}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.odCyl}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.odAxis}</td>
              <td className="px-3 py-2.5 text-sm text-slate-400">{rx.add}</td>
              <td className="px-3 py-2.5 text-sm text-slate-400">{rx.prism}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.va}</td>
            </tr>
            <tr>
              <td className="px-3 py-2.5 text-xs font-bold text-slate-500 text-right">OS</td>
              <td className="px-3 py-2.5 text-sm font-semibold text-slate-700">{rx.osSph}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.osCyl}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.osAxis}</td>
              <td className="px-3 py-2.5 text-sm text-slate-400">{rx.add}</td>
              <td className="px-3 py-2.5 text-sm text-slate-400">{rx.prism}</td>
              <td className="px-3 py-2.5 text-sm text-slate-600">{rx.va}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-slate-400">PD {rx.pd}</p>
        {rx.note && <p className="text-xs text-slate-500 italic text-right">«{rx.note}»</p>}
      </div>
    </div>
  );
}

// ─── Vision Progress ──────────────────────────────────────────────────────────

export function VisionProgress({ rxList }: { rxList: RxRecord[] }) {
  if (rxList.length < 2) return null;

  const rows = rxList.map((rx, i) => {
    if (i === rxList.length - 1) return { rx, change: null };
    const curr  = parseFloat(rx.odSph.replace("−","-").replace("+",""));
    const prev  = parseFloat(rxList[i+1].odSph.replace("−","-").replace("+",""));
    const delta = isNaN(curr) || isNaN(prev) ? null : +(curr - prev).toFixed(2);
    return { rx, change: delta };
  });

  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">تطور النظر</h3>
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white" style={{ boxShadow: SHADOW }}>
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {["التاريخ","الأخصائي","OD SPH/CYL×AXIS","OS SPH/CYL×AXIS","التغير"].map(h => (
                <th key={h} className="px-4 py-2.5 text-xs font-semibold text-slate-400">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(({ rx, change }) => (
              <tr key={rx.id} className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{rx.date}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{rx.doctor}</td>
                <td className="px-4 py-3 text-xs font-mono text-slate-700">{rx.odSph}/{rx.odCyl}×{rx.odAxis}</td>
                <td className="px-4 py-3 text-xs font-mono text-slate-700">{rx.osSph}/{rx.osCyl}×{rx.osAxis}</td>
                <td className="px-4 py-3">
                  {change === null ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">—</span>
                  ) : change === 0 ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">بدون تغيير</span>
                  ) : change < 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600">
                      <TrendingDown className="h-3 w-3" />OD {Math.abs(change).toFixed(2)}-
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                      <TrendingUp className="h-3 w-3" />OD +{change.toFixed(2)}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
