import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import {
  CustomersHeader,
  CustomersFilters,
  CustomersTable,
  CustomersPagination,
  QuickAddModal,
} from "./components";
import { useCustomersPage } from "./hooks";
import { transformCustomer } from "./helpers";

export function CustomersPage() {
  const navigate = useNavigate();

  const {
    search,
    filterB2B,
    showBranchDrop,
    showQuickAdd,
    page,
    selected,
    customers,
    branches,
    insurersMap,
    meta,
    isLoading,
    setSearch,
    setFilterB2B,
    setShowBranchDrop,
    setShowQuickAdd,
    setPage,
    handleToggleAll,
    handleToggle,
  } = useCustomersPage();

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* ── Header ── */}
      <CustomersHeader
        totalCustomers={meta?.total}
        onQuickAdd={() => setShowQuickAdd(true)}
        onNewCustomer={() => navigate("/admin/customers/new")}
      />

      {/* ── Filters ── */}
      <CustomersFilters
        search={search}
        onSearchChange={setSearch}
        filterB2B={filterB2B}
        onFilterB2BChange={setFilterB2B}
        branches={branches}
        showBranchDrop={showBranchDrop}
        onToggleBranchDrop={() => setShowBranchDrop((v) => !v)}
        onCloseBranchDrop={() => setShowBranchDrop(false)}
      />

      {/* ── Table ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <CustomersTable
          customers={customers.map((c) => transformCustomer(c, insurersMap))}
          selected={selected}
          onToggleAll={handleToggleAll}
          onToggle={handleToggle}
          onRowClick={(id) => navigate(`/admin/customers/${id}`)}
          total={meta?.total ?? 0}
        />
      )}

      {/* ── Pagination ── */}
      <CustomersPagination
        currentPage={page}
        lastPage={meta?.last_page ?? 1}
        onPageChange={setPage}
      />

      {/* ── Quick-add modal ── */}
      {showQuickAdd && (
        <QuickAddModal
          onClose={() => setShowQuickAdd(false)}
          onFull={() => {
            setShowQuickAdd(false);
            navigate("/admin/customers/new");
          }}
        />
      )}
    </div>
  );
}
