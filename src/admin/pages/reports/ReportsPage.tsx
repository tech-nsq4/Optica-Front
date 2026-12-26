import { useState, type ReactNode } from "react";
import {
  AlertCircle, ArrowLeftRight, BadgeDollarSign, Building2, ClipboardList, CreditCard,
  Download, LayoutGrid, Package, Percent, Pill, RefreshCw, ShieldCheck, ShoppingBag,
  TrendingUp, Users, Wallet, type LucideIcon,
} from "lucide-react";
import {
  useSalesReport, useVATReport, useStaffReport, useStockReport, useBranchesReport,
  usePaymentsReport, useProductsReport, useCategoriesReport, useInsuranceReport,
  useMovementsReport, useAsOfReport, useOrdersReport, useProfitsReport,
  useCommissionsReport,
} from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import { reportsService, type ExportType } from "@/admin/services/reports.service";
import {
  SalesTab, VATTab, StaffTab, StockTab, BranchesTab, PaymentsTab, ProductsTab,
  CategoriesTab, InsuranceTab, MovementsTab, AsOfTab, OrdersTab, ProfitsTab,
  CommissionsTab,
} from "./components/tabs";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { useBranchContext } from "@/admin/hooks/useBranchContext";

type ReportTab =
  | "sales" | "vat" | "staff" | "stock" | "branches" | "payments" | "products"
  | "categories" | "insurance" | "movements" | "as_of" | "orders" | "profits"
  | "commissions";

interface TabItem {
  id: ReportTab;
  label: string;
  hint: string;
  icon: LucideIcon;
}

interface Group {
  title: string;
  icon: LucideIcon;
  solid: string; // لون التبويب النشط
  soft: string; // خلفية الأيقونة
  tabs: TabItem[];
}

const GROUPS: Group[] = [
  {
    title: "المبيعات",
    icon: TrendingUp, solid: "bg-indigo-600", soft: "bg-indigo-100 text-indigo-700",
    tabs: [
      { id: "sales", label: "المبيعات", hint: "أداء البيع خلال الفترة", icon: TrendingUp },
      { id: "orders", label: "الطلبات", hint: "متابعة الطلبات", icon: ShoppingBag },
      { id: "products", label: "المنتجات", hint: "أداء كل منتج", icon: Pill },
      { id: "categories", label: "الفئات", hint: "المبيعات حسب الفئة", icon: LayoutGrid },
    ],
  },
  {
    title: "المالية",
    icon: Wallet, solid: "bg-emerald-600", soft: "bg-emerald-100 text-emerald-700",
    tabs: [
      { id: "profits", label: "الأرباح", hint: "الربحية وهوامشها", icon: Wallet },
      { id: "payments", label: "المدفوعات", hint: "طرق الدفع والتحصيل", icon: CreditCard },
      { id: "vat", label: "الضريبة", hint: "ضريبة القيمة المضافة", icon: Percent },
      { id: "insurance", label: "التأمين", hint: "مبيعات ومطالبات التأمين", icon: ShieldCheck },
    ],
  },
  {
    title: "المخزون",
    icon: Package, solid: "bg-amber-600", soft: "bg-amber-100 text-amber-700",
    tabs: [
      { id: "stock", label: "المخزون", hint: "حالة المخزون", icon: Package },
      { id: "movements", label: "الحركات", hint: "حركة الأصناف", icon: ArrowLeftRight },
      { id: "as_of", label: "جرد المخزون", hint: "أرصدة المخزون في تاريخ محدد", icon: ClipboardList },
    ],
  },
  {
    title: "الفريق والفروع",
    icon: Users, solid: "bg-rose-600", soft: "bg-rose-100 text-rose-700",
    tabs: [
      { id: "staff", label: "الموظفين", hint: "أداء الموظفين", icon: Users },
      { id: "branches", label: "الفروع", hint: "مقارنة أداء الفروع", icon: Building2 },
      { id: "commissions", label: "العمولات", hint: "عمولات الموظفين", icon: BadgeDollarSign },
    ],
  },
];

// تأكد أن الـ API يدعم هذه القيم
const PRESETS = [
  { value: "today", label: "اليوم" },
  { value: "week", label: "الأسبوع" },
  { value: "month", label: "الشهر" },
  { value: "year", label: "السنة" },
];

// يطبّق على الكروت داخل ملفات التقارير: بدون حدود، مع ظل خفيف
const CARD_STYLE = `
  .report-content :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]) {
    border: 0 !important;
    box-shadow: 0 1px 3px rgb(15 23 42 / 0.05), 0 8px 24px rgb(15 23 42 / 0.08) !important;
  }
`;

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
const BUTTON = `cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`;

interface QueryState {
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

function ReportSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="جاري تحميل التقرير">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}

function ReportError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
      <AlertCircle className="h-10 w-10 text-rose-500" aria-hidden />
      <p className="mt-4 font-semibold text-slate-900">تعذّر تحميل التقرير</p>
      <p className="mt-1 text-sm text-slate-500">تحقق من الاتصال ثم حاول مرة أخرى.</p>
      <button type="button" onClick={onRetry} className={`${BUTTON} mt-5`}>
        <RefreshCw className="h-4 w-4" aria-hidden />
        إعادة المحاولة
      </button>
    </div>
  );
}

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("sales");
  const [preset, setPreset] = useState("month");
  // from/to مخصصان لـ preset === "custom" — يُربطان بـ UI اختيار التاريخ حين يُضاف
  const fromDate: string | undefined = undefined;
  const toDate: string | undefined = undefined;
  const permissions = usePermissions();
  const selectedBranchId = useBranchContext();
  const canViewProfit = permissions.includes("*") || permissions.includes("reports.profit");

  const params: ReportParams = {
    preset,
    ...(preset === "custom" && fromDate ? { from: fromDate } : {}),
    ...(preset === "custom" && toDate   ? { to: toDate }     : {}),
    ...(selectedBranchId ? { branch_id: selectedBranchId } : {}),
  };

  const groups = GROUPS.map((g) => ({
    ...g,
    tabs: g.tabs.filter((t) => t.id !== "commissions" || canViewProfit),
  }));
  const activeGroup = groups.find((g) => g.tabs.some((t) => t.id === activeTab)) ?? groups[0];
  const activeItem = activeGroup.tabs.find((t) => t.id === activeTab);

  const salesQuery = useSalesReport(params);
  const vatQuery = useVATReport(params);
  const staffQuery = useStaffReport(params);
  const stockQuery = useStockReport(params);
  const branchesQuery = useBranchesReport(params);
  const paymentsQuery = usePaymentsReport(params);
  const productsQuery = useProductsReport(params);
  const categoriesQuery = useCategoriesReport(params);
  const insuranceQuery = useInsuranceReport(params);
  const movementsQuery = useMovementsReport(params);
  const asOfQuery = useAsOfReport(params);
  const ordersQuery = useOrdersReport(params);
  const profitsQuery = useProfitsReport(params);
  const commissionsQuery = useCommissionsReport(canViewProfit ? params : undefined);

  const queries: Record<ReportTab, QueryState> = {
    sales: salesQuery, vat: vatQuery, staff: staffQuery, stock: stockQuery,
    branches: branchesQuery, payments: paymentsQuery, products: productsQuery,
    categories: categoriesQuery, insurance: insuranceQuery, movements: movementsQuery,
    as_of: asOfQuery, orders: ordersQuery, profits: profitsQuery,
    commissions: commissionsQuery,
  };

  const content: Record<ReportTab, () => ReactNode> = {
    sales: () => salesQuery.data && <SalesTab data={salesQuery.data.data} />,
    vat: () => vatQuery.data && <VATTab data={vatQuery.data.data} />,
    staff: () => staffQuery.data && <StaffTab data={staffQuery.data.data} />,
    stock: () => stockQuery.data && <StockTab data={stockQuery.data.data} />,
    branches: () => branchesQuery.data && <BranchesTab data={branchesQuery.data.data} />,
    payments: () => paymentsQuery.data && <PaymentsTab data={paymentsQuery.data.data} />,
    products: () => productsQuery.data && <ProductsTab data={productsQuery.data.data} />,
    categories: () => categoriesQuery.data && <CategoriesTab data={categoriesQuery.data.data} />,
    insurance: () => insuranceQuery.data && <InsuranceTab data={insuranceQuery.data.data} />,
    movements: () => movementsQuery.data && <MovementsTab data={movementsQuery.data.data} />,
    as_of: () => asOfQuery.data && <AsOfTab data={asOfQuery.data.data} />,
    orders: () => ordersQuery.data && <OrdersTab data={ordersQuery.data.data} />,
    profits: () => profitsQuery.data && <ProfitsTab data={profitsQuery.data.data} />,
    commissions: () => commissionsQuery.data && <CommissionsTab data={commissionsQuery.data.data} />,
  };

  const current = queries[activeTab];

  const exportReport = async (type: ExportType) => {
    try {
      const blob = await reportsService.exportReport({
        type,
        preset,
        ...(preset === "custom" && fromDate ? { from: fromDate } : {}),
        ...(preset === "custom" && toDate ? { to: toDate } : {}),
        ...(selectedBranchId ? { branch_id: selectedBranchId } : {}),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${type}-${preset}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // silent — the user will see nothing happened; could add a toast here
    }
  };

  const ActiveIcon = activeItem?.icon ?? activeGroup.icon;

  return (
    <div className="min-h-full w-full bg-white p-4 sm:p-6" dir="rtl">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 pb-20 pt-7 text-white sm:px-8">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 right-1/3 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">التقارير</h1>
            <p className="mt-2 text-sm text-indigo-200">تحليل المبيعات والمخزون والأداء</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="الفترة" className="flex rounded-full bg-white/10 p-1 ring-1 ring-white/15">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  aria-pressed={preset === p.value}
                  onClick={() => setPreset(p.value)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                    preset === p.value ? "bg-white text-indigo-900 shadow" : "text-indigo-100 hover:bg-white/10"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => current.refetch()}
              disabled={current.isFetching}
              className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 transition-colors hover:bg-white/20 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <RefreshCw className={`h-4 w-4 ${current.isFetching ? "animate-spin" : ""}`} aria-hidden />
              تحديث
            </button>
          </div>
        </div>
      </header>

      {/* الأقسام الرئيسية */}
      <nav aria-label="أقسام التقارير" className="relative -mt-12 grid grid-cols-2 gap-3 px-3 sm:px-6 lg:grid-cols-4">
        {groups.map((group) => {
          const active = group.title === activeGroup.title;
          const Icon = group.icon;
          return (
            <button
              key={group.title}
              type="button"
              aria-pressed={active}
              onClick={() => !active && setActiveTab(group.tabs[0].id)}
              className={`cursor-pointer flex items-center gap-3 rounded-2xl p-4 text-right transition-all ${FOCUS} ${
                active ? `${group.solid} text-white shadow-lg` : "bg-white text-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 hover:shadow-xl"
              }`}
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${active ? "bg-white/20" : group.soft}`}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block font-bold">{group.title}</span>
                <span className={`block text-xs ${active ? "text-white/80" : "text-slate-500"}`}>
                  {group.tabs.length} تقارير
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* تقارير القسم المختار */}
      <div className="mt-5 flex gap-2 overflow-x-auto p-1">
        {activeGroup.tabs.map(({ id, label, icon: Icon }) => {
          const active = id === activeTab;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveTab(id)}
              className={`cursor-pointer inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${FOCUS} ${
                active ? "bg-slate-900 text-white shadow-md" : "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_rgba(15,23,42,0.08)] text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          );
        })}
      </div>

      <main className="mt-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${activeGroup.soft}`}>
              <ActiveIcon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{activeItem?.label}</h2>
              <p className="text-sm text-slate-500">{activeItem?.hint}</p>
            </div>
          </div>
            {activeTab === "profits" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => exportReport("profits")} className={BUTTON}>
                  <Download className="h-4 w-4" aria-hidden />
                  تصدير الأرباح (CSV)
                </button>
                <button type="button" onClick={() => exportReport("accountant")} className={BUTTON}>
                  <Download className="h-4 w-4" aria-hidden />
                  تصدير للمحاسب (CSV)
                </button>
              </div>
            )}
          </div>

        <style>{CARD_STYLE}</style>
        <div className="report-content">
          {current.isLoading ? (
            <ReportSkeleton />
          ) : current.isError ? (
            <ReportError onRetry={() => current.refetch()} />
          ) : (
            content[activeTab]()
          )}
        </div>
      </main>
    </div>
  );
}
