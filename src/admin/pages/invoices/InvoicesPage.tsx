import { useNavigate } from "react-router-dom";
import { useInvoices } from "@/admin/hooks/useInvoices";
import { useInvoicesPage } from "./hooks";
import {
  InvoicesHeader,
  InvoicesTable,
  InvoicesPagination,
} from "./components";

export function InvoicesPage() {
  const navigate = useNavigate();
  const page = useInvoicesPage();

  const params = {
    type: page.tab === "all" ? undefined : page.tab,
    q: page.search || undefined,
    payment_status: page.payFilter || undefined,
    zatca_status: page.zatcaFilter || undefined,
    page: page.page,
    per_page: 25,
  };

  const { data, isLoading, isFetching, isError } = useInvoices(params);

  // Client-side tab filter as fallback if API ignores the `type` param
  const rawInvoices = data?.data.invoices ?? [];
  const invoices = rawInvoices.filter(inv => {
    if (page.tab !== "all" && inv.type !== page.tab) return false;
    if (page.payFilter && inv.payment_status !== page.payFilter) return false;
    if (page.zatcaFilter && inv.zatca_status !== page.zatcaFilter) return false;
    return true;
  });

  const totals = data?.data.page_totals;
  const meta = data?.meta;

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <InvoicesHeader
        tab={page.tab}
        search={page.search}
        payFilter={page.payFilter}
        zatcaFilter={page.zatcaFilter}
        isFetching={isFetching}
        isLoading={isLoading}
        onTabChange={page.handleTabChange}
        onSearchChange={page.handleSearch}
        onPayFilterChange={v => {
          page.setPayFilter(v);
          page.setPage(1);
        }}
        onZatcaFilterChange={v => {
          page.setZatcaFilter(v);
          page.setPage(1);
        }}
      />

      {/* Error banner */}
      {isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل الفواتير. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {/* Table */}
      <InvoicesTable
        invoices={invoices}
        isLoading={isLoading}
        totals={totals}
        meta={meta}
        onRowClick={id => navigate(`/admin/invoices/${id}`)}
      />

      {/* Pagination */}
      {meta && <InvoicesPagination page={page.page} meta={meta} onPageChange={page.setPage} />}

      {/* Footer summary */}
      <p className="mt-4 text-center text-[11px] text-slate-300">
        {meta
          ? `${meta.total} مستند · الصفحة ${meta.current_page} من ${meta.last_page}`
          : ""}
      </p>
    </div>
  );
}
