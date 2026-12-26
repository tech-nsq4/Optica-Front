import { useState, type ReactNode } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CalendarDays,
  Building2,
  CreditCard,
  ChevronRight,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useExpense, useDeleteExpense } from "@/admin/hooks/useExpenses";
import { timeZoneForApiValue } from "@/shared/utils/date";

const CARD = "rounded-xl border border-slate-200 bg-white";

function formatAmount(halalas: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

// ميلادي + أرقام لاتينية (ar-SA لوحدها بترجّع هجري)
function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  }).format(new Date(dateStr));
}

function DetailRow({
  icon,
  label,
  children,
}: {
  icon?: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3 sm:gap-4">
      <dt className="flex items-center gap-2 text-sm text-slate-500">
        {icon}
        {label}
      </dt>
      <dd className="text-sm font-medium text-slate-900 sm:col-span-2">
        {children}
      </dd>
    </div>
  );
}

function AmountRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-medium tabular-nums text-slate-900">
        <bdi>{formatAmount(value)}</bdi>
        <span className="mr-1 text-xs text-slate-400">ر.س</span>
      </span>
    </div>
  );
}

export function ExpenseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const expenseId = Number(id);

  const canManage = useHasPermission("expenses.manage");
  const { data, isLoading, isError } = useExpense(expenseId);
  const deleteMut = useDeleteExpense();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const expense = data?.data.expense;

  const handleDelete = () => {
    if (!expense) return;
    setIsDeleting(true);
    deleteMut.mutate(expense.id, {
      onSuccess: () => navigate("/expenses"),
      onSettled: () => {
        setIsDeleting(false);
        setConfirmOpen(false);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError || !expense) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 py-24"
        dir="rtl"
      >
        <AlertCircle className="h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">تعذّر تحميل بيانات المصروف</p>
        <Link
          to="/expenses"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          العودة إلى المصاريف
        </Link>
      </div>
    );
  }

  const taxRate =
    expense.amount > 0 ? (expense.tax / expense.amount) * 100 : 0;

  return (
    <div className="w-full min-h-full p-5" dir="rtl">
      {/* White Header with Shadow */}
      <div
        className="rounded-2xl bg-white px-6 py-6 mb-6 border border-slate-100"
        style={{ boxShadow: "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)" }}
      >
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <Link
            to="/admin"
            className="hover:text-slate-700 transition-colors"
          >
            الرئيسية
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link
            to="/expenses"
            className="hover:text-slate-700 transition-colors"
          >
            المصاريف
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-slate-800 font-medium">تفاصيل المصروف</span>
        </div>

        {/* Title and actions */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              تفاصيل المصروف
            </h1>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span>{formatDate(expense.expense_date)}</span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center rounded-lg bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
                {expense.category_label}
              </span>
            </div>
          </div>

          {canManage && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all"
              >
                <Trash2 className="h-4 w-4" />
                <span>حذف</span>
              </button>
              <Link
                to={`/expenses/${expense.id}/edit`}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-sm"
              >
                <Pencil className="h-4 w-4" />
                <span>تعديل</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Details */}
        <section className={`${CARD} lg:col-span-2`}>
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              معلومات المصروف
            </h2>
          </div>
          <dl className="divide-y divide-slate-100">
            <DetailRow label="الوصف">{expense.description}</DetailRow>
            <DetailRow
              label="الفرع"
              icon={<Building2 className="h-4 w-4 text-slate-400" />}
            >
              {expense.branch.name}
            </DetailRow>
            <DetailRow
              label="تاريخ المصروف"
              icon={<CalendarDays className="h-4 w-4 text-slate-400" />}
            >
              {formatDate(expense.expense_date)}
            </DetailRow>
            <DetailRow
              label="طريقة الدفع"
              icon={<CreditCard className="h-4 w-4 text-slate-400" />}
            >
              {expense.method_label}
            </DetailRow>
            {expense.reference && (
              <DetailRow label="المرجع">
                <span className="tabular-nums">
                  <bdi>{expense.reference}</bdi>
                </span>
              </DetailRow>
            )}
          </dl>
        </section>

        {/* Summary */}
        <aside className={`${CARD} overflow-hidden lg:sticky lg:top-6`}>
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <p className="text-sm text-slate-500">إجمالي المصروف</p>
            <p className="mt-1 flex items-baseline gap-1.5 text-3xl font-bold tabular-nums text-slate-900">
              <bdi>{formatAmount(expense.total)}</bdi>
              <span className="text-sm font-medium text-slate-500">ر.س</span>
            </p>
          </div>

          <div className="divide-y divide-slate-100 px-6">
            <AmountRow label="المبلغ قبل الضريبة" value={expense.amount} />
            <AmountRow
              label={`الضريبة (${taxRate.toFixed(taxRate % 1 === 0 ? 0 : 1)}%)`}
              value={expense.tax}
            />
            <div className="flex items-center justify-between py-3">
              <span className="text-sm font-semibold text-slate-900">
                الإجمالي
              </span>
              <span className="text-sm font-bold tabular-nums text-slate-900">
                <bdi>{formatAmount(expense.total)}</bdi>
                <span className="mr-1 text-xs font-medium text-slate-400">
                  ر.س
                </span>
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Delete confirmation */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50">
                <Trash2 className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <h3
                  id="delete-title"
                  className="text-base font-semibold text-slate-900"
                >
                  حذف المصروف
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  سيتم حذف المصروف «{expense.description}» نهائيًا ولا يمكن
                  التراجع عن ذلك.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                disabled={isDeleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isDeleting ? "جاري الحذف..." : "حذف المصروف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}