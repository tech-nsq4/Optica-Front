import { SHADOW, SUB_INVOICES } from "../settingsData";

export function SubscriptionTab() {
  return (
    <div className="grid grid-cols-5 gap-5">
      {/* Current plan */}
      <div className="col-span-2 rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-4">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">● احترافية</span>
          <h2 className="text-sm font-bold text-slate-800">الاشتراك</h2>
        </div>
        <div className="space-y-2 text-sm text-right">
          <div className="flex justify-between">
            <span className="text-slate-700 font-semibold">897.00 / شهر</span>
            <span className="text-slate-400">299 ر.س × 3 فروع</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-700">30 نوفمبر 2026</span>
            <span className="text-slate-400">التجديد القادم</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-700 font-mono">مدى ●●●●● 4471</span>
            <span className="text-slate-400">طريقة الدفع</span>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button className="text-sm text-red-400 hover:text-red-500 transition cursor-pointer">إلغاء الاشتراك</button>
          <button className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">مقارنة الباقات</button>
        </div>
      </div>

      {/* Invoices */}
      <div className="col-span-3 rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 text-right">فواتير الاشتراك</h2>
        </div>
        <table className="w-full text-right text-sm" dir="rtl">
          <tbody className="divide-y divide-slate-50">
            {SUB_INVOICES.map(inv => (
              <tr key={inv.id} className="hover:bg-slate-50 transition">
                <td className="px-5 py-3 font-mono text-xs text-indigo-500">{inv.id}</td>
                <td className="px-5 py-3 text-slate-600">{inv.date}</td>
                <td className="px-5 py-3 font-bold text-slate-800">{inv.amount.toLocaleString("en-US")}</td>
                <td className="px-5 py-3">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">● {inv.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
