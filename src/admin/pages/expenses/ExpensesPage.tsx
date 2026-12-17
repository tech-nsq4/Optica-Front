import { useNavigate } from "react-router-dom";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useExpenses } from "@/admin/hooks/useExpenses";
import { useExpensesPage } from "./hooks/useExpensesPage";
import {
  ExpensesHeader,
  ExpensesTable,
  ExpensesPagination,
  ExpensesSummary,
} from "./components";

export function ExpensesPage() {
  const navigate = useNavigate();
  const page = useExpensesPage();
  const canView = useHasPermission("expenses.view");

  const params = {
    category: page.categoryFilter || undefined,
    from: page.fromDate || undefined,
    to: page.toDate || undefined,
    page: page.page,
    per_page: 50,
  };

  const { data, isLoading, isFetching, isError } = useExpenses(params);

  const expenses = data?.data.expenses ?? [];
  const summary = data?.data;
  const meta = data?.meta;

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض المصاريف</p>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <ExpensesHeader
        categoryFilter={page.categoryFilter}
        fromDate={page.fromDate}
        toDate={page.toDate}
        isFetching={isFetching}
        isLoading={isLoading}
        onCategoryFilterChange={page.setCategoryFilter}
        onFromDateChange={page.setFromDate}
        onToDateChange={page.setToDate}
        onAddClick={() => navigate("/admin/expenses/new")}
      />

      {/* Error banner */}
      {isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل المصاريف. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {/* Summary */}
      {summary && <ExpensesSummary summary={summary} isLoading={isLoading} />}

      {/* Table */}
      <ExpensesTable
        expenses={expenses}
        isLoading={isLoading}
        meta={meta}
        onRowClick={(id: number) => navigate(`/admin/expenses/${id}`)}
      />

      {/* Pagination */}
      {meta && (
        <ExpensesPagination
          page={page.page}
          meta={meta}
          onPageChange={page.setPage}
        />
      )}

      {/* Footer summary */}
      <p className="mt-4 text-center text-[11px] text-slate-300">
        {meta
          ? `${meta.total} مصروف · الصفحة ${meta.current_page} من ${meta.last_page}`
          : ""}
      </p>
    </div>
  );
}
