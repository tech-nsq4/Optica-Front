import { useNavigate } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight, FileText, Files } from "lucide-react";
import { useInvoices } from "@/admin/hooks/useInvoices";
import { useInvoicesPage } from "./hooks";
import {
  InvoicesHeader,
  InvoicesTable,
} from "./components";

function Pager({ page, lastPage, onChange }: { page: number; lastPage: number; onChange: (p: number) => void }) {
  const last = Math.max(lastPage, 1);
  const start = Math.max(1, Math.min(page - 2, last - 4));
  const numbers = Array.from({ length: Math.min(5, last) }, (_, i) => start + i);
  const base = "flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const idle = "bg-white text-slate-600 shadow-[0_2px_10px_rgba(15,23,42,0.08)] hover:bg-slate-50";

  return (
    <nav aria-label="صفحات الفواتير" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">الصفحة {page} من {last}</p>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="الصفحة السابقة" disabled={page <= 1} onClick={() => onChange(page - 1)} className={`${base} ${idle}`}>
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
        {numbers.map((n) => (
          <button
            key={n}
            type="button"
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
            className={`${base} ${n === page ? "bg-indigo-600 text-white shadow-md" : idle}`}
          >
            {n}
          </button>
        ))}
        <button type="button" aria-label="الصفحة التالية" disabled={page >= last} onClick={() => onChange(page + 1)} className={`${base} ${idle}`}>
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </nav>
  );
}

export function InvoicesPage() {
  const navigate = useNavigate();
  const page = useInvoicesPage();

  const params = {
    type: page.tab === "all" ? undefined : page.tab,
    q: page.search || undefined,
    payment_status: page.payFilter || undefined,
    zatca_status: page.zatcaFilter || undefined,
    page: page.page,
    per_page: 10,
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
    <div className="invoices-page min-h-full w-full space-y-5 p-4 sm:p-6" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-bl from-violet-800 via-indigo-700 to-indigo-900 px-5 py-6 text-white shadow-sm sm:px-7">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <FileText className="h-6 w-6" strokeWidth={1.8} aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-bold">الفواتير</h1>
            <p className="mt-1 text-sm text-indigo-100">متابعة الفواتير وحالة الدفع والزكاة</p>
          </div>
        </div>
        {meta && (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white/95">
            <Files className="h-4 w-4" aria-hidden />
            عدد المستندات: {meta.total}
          </div>
        )}
      </header>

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

      {isError && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
          تعذّر تحميل الفواتير. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      <InvoicesTable
        invoices={invoices}
        isLoading={isLoading}
        totals={totals}
        meta={meta}
        onRowClick={id => navigate(`/invoices/${id}`)}
      />

      {meta && (
        <Pager
          page={page.page}
          lastPage={meta.last_page}
          onChange={page.setPage}
        />
      )}
    </div>
  );
}
