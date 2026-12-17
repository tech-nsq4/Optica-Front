import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useExpense, useUpdateExpense } from "@/admin/hooks/useExpenses";
import { ExpenseForm } from "./components/ExpenseForm";
import type { CreateExpensePayload } from "@/admin/services/expenses.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function ExpenseEditPage() {
  const { id } = useParams<{ id: string }>();
  const expenseId = Number(id);
  const navigate = useNavigate();

  const canManage = useHasPermission("expenses.manage");
  const { data: expenseData, isLoading } = useExpense(expenseId);
  const { mutate: updateExpense, isPending } = useUpdateExpense(expenseId);

  const expense = expenseData?.data?.expense;

  if (!canManage) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">
          ليس لديك صلاحية لتعديل المصروفات
        </p>
        <Link
          to="/admin/expenses"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للمصروفات
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!expense) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">تعذّر تحميل بيانات المصروف</p>
        <Link
          to="/admin/expenses"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للمصروفات
        </Link>
      </div>
    );
  }

  const handleSubmit = (payload: CreateExpensePayload) => {
    // UpdateExpensePayload has optional fields but CreateExpensePayload has all fields
    // We only send the fields that might have changed
    updateExpense(
      {
        expense_date: payload.expense_date,
        category: payload.category,
        description: payload.description,
        amount: payload.amount,
        tax: payload.tax,
        method: payload.method,
        reference: payload.reference,
      },
      {
        onSuccess: () => {
          navigate(`/admin/expenses/${expenseId}`);
        },
      }
    );
  };

  const handleCancel = () => {
    navigate(`/admin/expenses/${expenseId}`);
  };

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      <div
        className="rounded-2xl bg-white px-6 py-5 mb-5"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Link
            to={`/admin/expenses/${expenseId}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">تعديل مصروف</h1>
        </div>
        <p className="text-sm text-slate-500 mr-11">
          تعديل بيانات المصروف · {expense.category_label}
        </p>
      </div>

      <div
        className="rounded-2xl bg-white px-6 py-6"
        style={{ boxShadow: SHADOW }}
      >
        <ExpenseForm
          branchId={expense.branch_id}
          initialData={expense}
          isEditMode={true}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isPending}
          validationErrors={{}}
        />
      </div>
    </div>
  );
}

export default ExpenseEditPage;
