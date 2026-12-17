import { useNavigate } from "react-router-dom";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { usePurchases } from "@/admin/hooks/usePurchases";
import { usePurchasesPage } from "./hooks/usePurchasesPage";
import {
  PurchasesHeader,
  PurchasesTable,
  PurchasesPagination,
  PurchaseKPIs,
} from "./components";

const PER_PAGE = 25;

export function PurchasesPage() {
  const navigate = useNavigate();
  const page = usePurchasesPage();
  const canView = useHasPermission("purchases.view");

  const params = {
    status: page.statusFilter || undefined,
    q: page.search || undefined,
    page: page.page,
    per_page: PER_PAGE,
  };

  const { data, isLoading, isFetching, isError } = usePurchases(params);

  const purchases = data?.data?.purchases ?? [];
  const kpis = data?.data?.kpis;
  const meta = data?.meta;

  if (!canView) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض المشتريات</p>
      </div>
    );
  }

  const handleStatusFilterChange = (value: typeof page.statusFilter) => {
    page.setStatusFilter(value);
    page.setPage(1);
  };

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <PurchasesHeader
        statusFilter={page.statusFilter}
        search={page.search}
        isFetching={isFetching}
        isLoading={isLoading}
        onStatusFilterChange={handleStatusFilterChange}
        onSearchChange={page.handleSearch}
        onAddClick={() => navigate("/admin/purchases/new")}
      />

      {/* Error banner */}
      {isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل المشتريات. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {/* KPIs (يعرض skeleton أثناء التحميل) */}
      <PurchaseKPIs kpis={kpis} isLoading={isLoading} />

      {/* Table */}
      <PurchasesTable
        purchases={purchases}
        isLoading={isLoading}
        meta={meta}
        onRowClick={(id: number | string) => navigate(`/admin/purchases/${id}`)}
      />

      {/* Pagination */}
      {meta && (
        <PurchasesPagination
          page={page.page}
          meta={meta}
          onPageChange={page.setPage}
        />
      )}

      {/* Footer summary */}
      <p className="mt-4 text-center text-[11px] text-slate-300">
        {meta
          ? `${meta.total} فاتورة شراء · الصفحة ${meta.current_page} من ${meta.last_page}`
          : ""}
      </p>
    </div>
  );
}

export default PurchasesPage;
