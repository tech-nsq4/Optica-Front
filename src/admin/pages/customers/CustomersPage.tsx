import { useNavigate } from "react-router-dom";
import { Loader2, Users, UserPlus, Zap } from "lucide-react";
import { CustomersFilters, CustomersTable, CustomersPagination, QuickAddModal } from "./components";
import { useCustomersPage } from "./hooks";
import { transformCustomer } from "./helpers";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .customers-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 10px 40px rgb(49 46 129 / 0.10) !important;
  }
  .customers-page button:not(:disabled), .customers-page select, .customers-page tbody tr { cursor: pointer; }
  .customers-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;

export function CustomersPage() {
  const navigate = useNavigate();

  const {
    search, filterB2B, showQuickAdd, page, selected, customers, insurersMap, meta, isLoading,
    setSearch, setFilterB2B, setShowQuickAdd, setPage, handleToggleAll, handleToggle,
  } = useCustomersPage();

  return (
    <div className="customers-page min-h-full w-full bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <div className="space-y-5">
        <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 py-9 text-white sm:px-9">
          <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Users className="h-8 w-8" aria-hidden />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold">العملاء</h1>
              <p className="mt-2 text-sm text-indigo-200">
                {meta ? `${meta.total} عميل مسجل` : "إدارة بيانات العملاء"}
              </p>
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowQuickAdd(true)}
              className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Zap className="h-4 w-4" aria-hidden />
              إضافة سريعة
            </button>
            <button
              type="button"
              onClick={() => navigate("/customers/new")}
              className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              عميل جديد
            </button>
          </div>
        </header>

        <CustomersFilters
          search={search}
          onSearchChange={setSearch}
          filterB2B={filterB2B}
          onFilterB2BChange={setFilterB2B}
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-20" role="status" aria-label="جاري التحميل">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          </div>
        ) : (
          <CustomersTable
            customers={customers.map((c) => transformCustomer(c, insurersMap))}
            selected={selected}
            onToggleAll={handleToggleAll}
            onToggle={handleToggle}
            onRowClick={(id) => navigate(`/customers/${id}`)}
            total={meta?.total ?? 0}
          />
        )}

        <CustomersPagination currentPage={page} lastPage={meta?.last_page ?? 1} onPageChange={setPage} />
      </div>

      {showQuickAdd && (
        <QuickAddModal
          onClose={() => setShowQuickAdd(false)}
          onFull={() => {
            setShowQuickAdd(false);
            navigate("/customers/new");
          }}
        />
      )}
    </div>
  );
}