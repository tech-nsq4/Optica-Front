import { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { useExpenseCategories } from "@/admin/hooks/useExpenses";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type {
  CreateExpensePayload,
  ExpenseMethod,
  Expense,
} from "@/admin/services/expenses.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface ExpenseFormProps {
  branchId: number;
  isSubmitting: boolean;
  validationErrors: Record<string, string>;
  onSubmit: (payload: CreateExpensePayload) => void;
  onCancel: () => void;
  initialData?: Expense;
  isEditMode?: boolean;
}

export function ExpenseForm({
  branchId,
  isSubmitting,
  validationErrors,
  onSubmit,
  onCancel,
  initialData,
  isEditMode = false,
}: ExpenseFormProps) {
  const { data: categoriesData } = useExpenseCategories();
  const categories = categoriesData?.data.categories ?? [];

  // Form state — تاريخ الافتراضي لازم يكون تاريخ الرياض اللي المستخدم شايفه
  const [expenseDate, setExpenseDate] = useState(todayBusinessDateKey());
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("0.00");
  const [tax, setTax] = useState("0.00");
  const [method, setMethod] = useState<ExpenseMethod>("cash");
  const [reference, setReference] = useState("");

  // Load initial data for edit mode
  useEffect(() => {
    if (initialData && isEditMode) {
      setExpenseDate(initialData.expense_date);
      setCategory(initialData.category);
      setDescription(initialData.description);
      setAmount((initialData.amount / 100).toFixed(2));
      setTax((initialData.tax / 100).toFixed(2));
      setMethod(initialData.method);
      setReference(initialData.reference || "");
    }
  }, [initialData, isEditMode]);

  // Auto-calculate tax (15%)
  const handleAmountChange = (value: string) => {
    setAmount(value);
    const amountNum = parseFloat(value || "0");
    const taxNum = amountNum * 0.15;
    setTax(taxNum.toFixed(2));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!category || !description.trim()) return;

    const amountHalalas = Math.round(parseFloat(amount || "0") * 100);
    const taxHalalas = Math.round(parseFloat(tax || "0") * 100);

    const payload: CreateExpensePayload = {
      branch_id: branchId,
      expense_date: expenseDate,
      category,
      description: description.trim(),
      amount: amountHalalas,
      tax: taxHalalas,
      method,
      reference: reference.trim() || null,
    };

    onSubmit(payload);
  };

  const canSave = category && description.trim() && !isSubmitting;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Basic Info */}
      <div
        className="rounded-2xl bg-white p-5"
        style={{ boxShadow: SHADOW }}
      >
        <h3 className="text-sm font-bold text-slate-700 mb-4">معلومات المصروف</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Expense Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              التاريخ <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
            {validationErrors.expense_date && (
              <p className="text-xs text-rose-500 mt-1">{validationErrors.expense_date}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              الفئة <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            >
              <option value="">اختر فئة...</option>
              {categories.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.label}
                </option>
              ))}
            </select>
            {validationErrors.category && (
              <p className="text-xs text-rose-500 mt-1">{validationErrors.category}</p>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            الوصف <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="وصف تفصيلي للمصروف..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            required
          />
          {validationErrors.description && (
            <p className="text-xs text-rose-500 mt-1">{validationErrors.description}</p>
          )}
        </div>
      </div>

      {/* Amounts */}
      <div
        className="rounded-2xl bg-white p-5"
        style={{ boxShadow: SHADOW }}
      >
        <h3 className="text-sm font-bold text-slate-700 mb-4">المبالغ</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              المبلغ (ر.س) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              dir="ltr"
              required
            />
            {validationErrors.amount && (
              <p className="text-xs text-rose-500 mt-1">{validationErrors.amount}</p>
            )}
          </div>

          {/* Tax */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              الضريبة (ر.س)
            </label>
            <input
              type="text"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              dir="ltr"
            />
            <p className="text-xs text-slate-400 mt-1">سيتم حساب 15% تلقائياً</p>
          </div>
        </div>

        {/* Total */}
        <div className="mt-4 p-4 rounded-lg bg-slate-50">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">الإجمالي</span>
            <span className="text-xl font-bold text-indigo-600 tabular-nums" dir="ltr">
              {(parseFloat(amount || "0") + parseFloat(tax || "0")).toFixed(2)} ر.س
            </span>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div
        className="rounded-2xl bg-white p-5"
        style={{ boxShadow: SHADOW }}
      >
        <h3 className="text-sm font-bold text-slate-700 mb-4">طريقة الدفع</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              الطريقة <span className="text-rose-500">*</span>
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as ExpenseMethod)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="cash">نقداً</option>
              <option value="card">بطاقة</option>
              <option value="transfer">تحويل بنكي</option>
            </select>
          </div>

          {/* Reference */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              المرجع (اختياري)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="رقم الفاتورة أو المرجع"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!canSave}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              جاري الحفظ...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEditMode ? "حفظ التعديلات" : "حفظ المصروف"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
}
