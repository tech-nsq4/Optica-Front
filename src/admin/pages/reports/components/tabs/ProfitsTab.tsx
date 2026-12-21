import type { ProfitsReportData } from "@/admin/services/reports.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number | null): string {
  if (halalas === null) return "—";
  return (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(n: number): string {
  return n.toLocaleString("ar-SA");
}

export function ProfitsTab({ data }: { data: ProfitsReportData }) {
  const { kpis, breakdown } = data;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">صافي المبيعات</p>
          <p className="text-2xl font-bold text-indigo-600">
            {formatAmount(kpis.net_sales_ex_vat)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">تكلفة البضاعة</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatAmount(kpis.cogs)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-emerald-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-emerald-700 mb-1">الربح الإجمالي</p>
          <p className="text-2xl font-bold text-emerald-600">
            {formatAmount(kpis.gross_profit)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">هامش الربح</p>
          <p className="text-2xl font-bold text-slate-900">{formatNumber(kpis.margin_pct)}%</p>
        </div>
      </div>

      {/* Breakdown */}
      <div className="rounded-xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">تفصيل الأرباح</h3>
          <p className="text-sm text-slate-500">المصروفات والتسويات والربح الصافي</p>
        </div>
        <div className="p-6 space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">صافي المبيعات (قبل الضريبة)</span>
            <span className="text-sm font-semibold text-slate-900">{formatAmount(breakdown.net_sales_ex_vat)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">تكلفة المبيعات</span>
            <span className="text-sm font-semibold text-rose-600">−{formatAmount(breakdown.sale_cost)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">تكلفة المرتجعات</span>
            <span className="text-sm font-semibold text-emerald-600">+{formatAmount(breakdown.restocked_cost)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">تكلفة التالف</span>
            <span className="text-sm font-semibold text-rose-600">−{formatAmount(breakdown.damaged_cost)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b-2 border-slate-200">
            <span className="text-sm font-semibold text-slate-900">الربح الإجمالي</span>
            <span className="text-sm font-bold text-emerald-600">{formatAmount(breakdown.gross_profit)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">المصروفات التشغيلية</span>
            <span className="text-sm font-semibold text-rose-600">−{formatAmount(breakdown.operating_expenses)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">شطب التأمين</span>
            <span className="text-sm font-semibold text-rose-600">−{formatAmount(breakdown.insurer_writeoffs)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">تسويات المخزون</span>
            <span className="text-sm font-semibold text-slate-700">{formatAmount(breakdown.inventory_adjustments)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-700">صافي القيود</span>
            <span className="text-sm font-semibold text-slate-700">{formatAmount(breakdown.journal_net)} ر.س</span>
          </div>
          <div className="flex items-center justify-between py-3 bg-indigo-50 rounded-lg px-4 mt-4">
            <span className="text-sm font-bold text-indigo-900">الربح الصافي</span>
            <span className="text-lg font-bold text-indigo-600">{formatAmount(breakdown.net_profit)} ر.س</span>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">قيمة المخزون</p>
          <p className="text-xl font-bold text-slate-900">
            {formatAmount(kpis.inventory_value)} <span className="text-sm">ر.س</span>
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
          <p className="text-xs text-slate-500 mb-1">سطور بدون تكلفة</p>
          <p className="text-xl font-bold text-amber-600">{formatNumber(kpis.missing_cost_lines)}</p>
        </div>
      </div>
    </div>
  );
}
