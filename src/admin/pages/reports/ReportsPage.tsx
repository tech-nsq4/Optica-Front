import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  BarChart3,
  Building2,
  ClipboardList,
  CreditCard,
  Download,
  LayoutGrid,
  Package,
  Percent,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  useSalesReport,
  useVATReport,
  useStaffReport,
  useStockReport,
  useBranchesReport,
  usePaymentsReport,
  useProductsReport,
  useCategoriesReport,
  useInsuranceReport,
  useMovementsReport,
  useAsOfReport,
  useOrdersReport,
  useProfitsReport,
} from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import {
  SalesTab,
  VATTab,
  StaffTab,
  StockTab,
  BranchesTab,
  PaymentsTab,
  ProductsTab,
  CategoriesTab,
  InsuranceTab,
  MovementsTab,
  AsOfTab,
  OrdersTab,
  ProfitsTab,
} from "./components/tabs";

type ReportTab =
  | "sales"
  | "vat"
  | "staff"
  | "stock"
  | "branches"
  | "payments"
  | "products"
  | "categories"
  | "insurance"
  | "movements"
  | "as_of"
  | "orders"
  | "profits";

const TABS: { id: ReportTab; label: string; icon: LucideIcon }[] = [
  { id: "sales", label: "المبيعات", icon: TrendingUp },
  { id: "vat", label: "الضريبة", icon: Percent },
  { id: "staff", label: "الموظفين", icon: Users },
  { id: "stock", label: "المخزون", icon: Package },
  { id: "branches", label: "الفروع", icon: Building2 },
  { id: "payments", label: "المدفوعات", icon: CreditCard },
  { id: "products", label: "المنتجات", icon: ShoppingBag },
  { id: "categories", label: "الفئات", icon: LayoutGrid },
  { id: "insurance", label: "التأمين", icon: ShieldCheck },
  { id: "movements", label: "الحركات", icon: TrendingDown },
  { id: "as_of", label: "جرد المخزون", icon: ClipboardList },
  { id: "orders", label: "الطلبات", icon: ShoppingBag },
  { id: "profits", label: "الأرباح", icon: TrendingUp },
];

interface QueryState {
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

function ReportSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="جاري تحميل التقرير">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200/80 bg-white p-5">
            <div className="h-3 w-20 rounded bg-slate-100" />
            <div className="mt-5 h-6 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200/80 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="space-y-4 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${95 - i * 8}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ReportError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-white px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle className="h-6 w-6" aria-hidden />
      </span>
      <p className="mt-4 text-sm font-medium text-slate-900">تعذّر تحميل التقرير</p>
      <p className="mt-1 text-xs text-slate-500">تحقق من الاتصال ثم حاول مرة أخرى.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <RefreshCw className="h-4 w-4" aria-hidden />
        إعادة المحاولة
      </button>
    </div>
  );
}

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("sales");
  const [params] = useState<ReportParams>({ preset: "month" });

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

  const queries: Record<ReportTab, QueryState> = {
    sales: salesQuery,
    vat: vatQuery,
    staff: staffQuery,
    stock: stockQuery,
    branches: branchesQuery,
    payments: paymentsQuery,
    products: productsQuery,
    categories: categoriesQuery,
    insurance: insuranceQuery,
    movements: movementsQuery,
    as_of: asOfQuery,
    orders: ordersQuery,
    profits: profitsQuery,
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
  };

  const current = queries[activeTab];

  return (
    <div className="min-h-full w-full space-y-6 p-6" dir="rtl">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <BarChart3 className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">التقارير</h1>
            <p className="mt-0.5 text-sm text-slate-500">تحليل المبيعات والمخزون والأداء</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "profits" && (
            <>
              <button
                type="button"
                onClick={() => {
                  const baseUrl = import.meta.env.VITE_API_URL || "/api";
                  window.open(
                    `${baseUrl}/subscriber/reports/export?preset=${params.preset || "month"}`,
                    "_blank"
                  );
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Download className="h-4 w-4" aria-hidden />
                Export Profits CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  const baseUrl = import.meta.env.VITE_API_URL || "/api";
                  window.open(
                    `${baseUrl}/subscriber/reports/export?preset=${params.preset || "month"}&format=accountant`,
                    "_blank"
                  );
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Download className="h-4 w-4" aria-hidden />
                Export Accountant CSV
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => current.refetch()}
            disabled={current.isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <RefreshCw className={`h-4 w-4 ${current.isFetching ? "animate-spin" : ""}`} aria-hidden />
            تحديث
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="border-b border-slate-200">
        <div role="tablist" aria-label="أقسام التقارير" className="-mb-px flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 ${
                  active
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Content */}
      <div role="tabpanel">
        {current.isLoading ? (
          <ReportSkeleton />
        ) : current.isError ? (
          <ReportError onRetry={() => current.refetch()} />
        ) : (
          content[activeTab]()
        )}
      </div>
    </div>
  );
}