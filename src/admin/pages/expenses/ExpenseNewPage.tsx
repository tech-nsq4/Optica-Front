import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useBranchContext } from "@/admin/hooks/useBranchContext";
import { useCreateExpense } from "@/admin/hooks/useExpenses";
import { ApiError } from "@/shared/services/api";
import { ExpenseForm } from "./components/ExpenseForm";
import type { CreateExpensePayload } from "@/admin/services/expenses.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function ExpenseNewPage() {
  const navigate = useNavigate();
  const branchId = useBranchContext();
  const createMut = useCreateExpense();
  const canManage = useHasPermission("expenses.manage");

  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  if (!canManage) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لإضافة مصاريف</p>
        <Link to="/admin/expenses" className="text-indigo-500 text-sm hover:underline">
          العودة للمصاريف
        </Link>
      </div>
    );
  }

  if (!branchId) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">الرجاء اختيار فرع أولاً</p>
        <Link to="/admin/expenses" className="text-indigo-500 text-sm hover:underline">
          العودة للمصاريف
        </Link>
      </div>
    );
  }

  const handleSubmit = (payload: CreateExpensePayload) => {
    setError("");
    setValidationErrors({});

    createMut.mutate(payload, {
      onSuccess: (response) => {
        navigate(`/admin/expenses/${response.data.expense.id}`);
      },
      onError: (err: unknown) => {
        if (err instanceof ApiError && "errors" in err) {
          const errs = (err as ApiError & { errors: Record<string, string[]> }).errors;
          const flat: Record<string, string> = {};
          Object.entries(errs).forEach(([k, v]) => {
            flat[k] = Array.isArray(v) ? v[0] : String(v);
          });
          setValidationErrors(flat);
        }
        setError(err instanceof Error ? err.message : "حدث خطأ أثناء إضافة المصروف");
      },
    });
  };

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <div
        className="rounded-2xl bg-white px-6 py-5 mb-5"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Link
            to="/admin/expenses"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">مصروف جديد</h1>
        </div>
        <p className="text-sm text-slate-500 mr-11">
          تسجيل مصروف تشغيلي أو إداري جديد
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      {/* Form */}
      <ExpenseForm
        branchId={branchId}
        isSubmitting={createMut.isPending}
        validationErrors={validationErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/admin/expenses")}
      />
    </div>
  );
}
