import { useNavigate } from "react-router-dom";
import { AlertCircle, Receipt, Wallet } from "lucide-react";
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
    <div
      className="expenses-page min-h-full w-full space-y-4 bg-slate-50/70 p-4 sm:p-6"
      dir="rtl"
    >
      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-900 px-6 py-6 text-white sm:px-8">
        <div className="relative flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Wallet className="h-7 w-7" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-bold">المصاريف</h1>
            <p className="mt-1 text-sm text-indigo-100/90">متابعة مصاريف المحل وتصنيفها</p>
          </div>
        </div>
        {meta && (
          <div className="relative flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15">
            <Receipt className="h-4 w-4" aria-hidden />
            عدد المصاريف: {meta.total}
          </div>
        )}
      </header>

      <ExpensesHeader
        categoryFilter={page.categoryFilter}
        fromDate={page.fromDate}
        toDate={page.toDate}
        isFetching={isFetching}
        isLoading={isLoading}
        onCategoryFilterChange={page.setCategoryFilter}
        onFromDateChange={page.setFromDate}
        onToDateChange={page.setToDate}
        onAddClick={() => navigate("/expenses/new")}
      />

      {isError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
          تعذّر تحميل المصاريف. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {summary && <ExpensesSummary summary={summary} isLoading={isLoading} />}

      <ExpensesTable
        expenses={expenses}
        isLoading={isLoading}
        meta={meta}
        onRowClick={(id: number) => navigate(`/expenses/${id}`)}
      />

      {meta && (
        <ExpensesPagination page={page.page} meta={meta} onPageChange={page.setPage} />
      )}

      {meta && (
        <p className="text-center text-xs text-slate-400">
          الصفحة {meta.current_page} من {meta.last_page}
        </p>
      )}
    </div>
  );
}
