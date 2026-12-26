import { Eye, Loader2 } from "lucide-react";
import type { Expense } from "@/admin/services/expenses.service";
import { timeZoneForApiValue } from "@/shared/utils/date";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  // expense_date تاريخ بس (YYYY-MM-DD) → تنسيق بتوقيت UTC عشان اليوم ما يتغيرش
  return new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  }).format(date);
}

function Money({ value, strong }: { value: number; strong?: boolean }) {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-baseline justify-center gap-1 tabular-nums ${
        strong ? "font-semibold text-slate-900" : "text-slate-700"
      }`}
    >
      <span>{formatAmount(value)}</span>
      <span className="text-xs text-slate-400">ر.س</span>
    </span>
  );
}

/*
 * Grid lines: every cell has a bottom border and a left border (the line
 * that separates it from the next column in RTL). The last cell in a row
 * has no left border and the last row has no bottom border, because the
 * outer wrapper already draws the frame.
 */
const CELL_BORDER = "border-b border-l border-slate-200 last:border-l-0";
const TH = `${CELL_BORDER} px-3 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap bg-slate-50`;
const TD = `${CELL_BORDER} px-3 py-3.5 text-sm align-middle`;

export function ExpensesTable({
  expenses,
  isLoading,
  onRowClick,
}: {
  expenses: Expense[];
  isLoading: boolean;
  meta?: { current_page: number; per_page: number; total: number; last_page: number };
  onRowClick: (id: number) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-sm text-slate-500">لا توجد مصاريف</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden border border-slate-200"
      style={{ boxShadow: SHADOW }}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse">
          <colgroup>
            <col style={{ width: "12%" }} /> {/* التاريخ */}
            <col style={{ width: "10%" }} /> {/* الفئة */}
            <col style={{ width: "24%" }} /> {/* الوصف */}
            <col style={{ width: "12%" }} /> {/* الفرع */}
            <col style={{ width: "12%" }} /> {/* المبلغ */}
            <col style={{ width: "10%" }} /> {/* الضريبة */}
            <col style={{ width: "12%" }} /> {/* الإجمالي */}
            <col style={{ width: "8%" }} /> {/* إجراءات */}
          </colgroup>

          <thead>
            <tr>
              <th className={`${TH} text-center`}>التاريخ</th>
              <th className={`${TH} text-center`}>الفئة</th>
              <th className={`${TH} text-right`}>الوصف</th>
              <th className={`${TH} text-center`}>الفرع</th>
              <th className={`${TH} text-center`}>المبلغ</th>
              <th className={`${TH} text-center`}>الضريبة</th>
              <th className={`${TH} text-center`}>الإجمالي</th>
              <th className={`${TH} text-center`}>إجراءات</th>
            </tr>
          </thead>

          <tbody className="[&>tr:last-child>td]:border-b-0">
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onRowClick(expense.id)}
              >
                <td className={`${TD} text-center text-slate-700 whitespace-nowrap`}>
                  {formatDate(expense.expense_date)}
                </td>

                <td className={`${TD} text-center`}>
                  <span className="inline-flex max-w-full items-center rounded-lg bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    <span className="truncate">{expense.category_label}</span>
                  </span>
                </td>

                <td className={`${TD} text-right text-slate-700`}>
                  <div className="truncate" title={expense.description}>
                    {expense.description}
                  </div>
                </td>

                <td className={`${TD} text-center text-slate-600`}>
                  <div className="truncate" title={expense.branch.name}>
                    {expense.branch.name}
                  </div>
                </td>

                <td className={`${TD} text-center whitespace-nowrap`}>
                  <Money value={expense.amount} />
                </td>

                <td className={`${TD} text-center whitespace-nowrap`}>
                  <Money value={expense.tax} />
                </td>

                <td className={`${TD} text-center whitespace-nowrap`}>
                  <Money value={expense.total} strong />
                </td>

                <td className={`${TD} text-center`}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRowClick(expense.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>عرض</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}