import { useState } from "react";
import { X } from "lucide-react";
import { useCreateTreasuryEntry } from "@/admin/hooks/useTreasury";
import { useEffectiveBranchContext as useBranchContext } from "@/admin/hooks/useBranchContext";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type { TreasuryKind, TreasuryAccount } from "@/admin/services/treasury.service";
import { useAccounts } from "@/admin/hooks/useJournal";

export function CreateEntryDialog({
  lockedUntil,
  onClose,
  onSuccess,
}: {
  lockedUntil: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const branchId = useBranchContext();
  const createMut = useCreateTreasuryEntry();
  const accountsQuery = useAccounts();
  const counterAccounts = (accountsQuery.data?.data.accounts ?? [])
    .filter((item) => !item.group && item.active && item.treasury === null);

  const [entryDate, setEntryDate] = useState(todayBusinessDateKey());
  const [kind, setKind] = useState<TreasuryKind>("in");
  const [account, setAccount] = useState<TreasuryAccount>("cash");
  const [targetAccount, setTargetAccount] = useState<TreasuryAccount>("bank");
  const [counterAccountId, setCounterAccountId] = useState("");
  const [amount, setAmount] = useState("0.00");
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId || !description.trim()) return;
    if (lockedUntil && entryDate <= lockedUntil && !window.confirm(`تاريخ العملية ${entryDate} يقع داخل الفترة المقفولة حتى ${lockedUntil}. السيرفر قد يرفض التسجيل. هل تريد المتابعة؟`)) return;

    // Validation: target account must differ from source account for transfers
    if (kind === "transfer" && account === targetAccount) {
      alert("الحساب المصدر والحساب الهدف يجب أن يكونا مختلفين");
      return;
    }

    const amountHalalas = Math.round(parseFloat(amount || "0") * 100);

    createMut.mutate(
      {
        branch_id: branchId,
        entry_date: entryDate,
        kind,
        account,
        target_account: kind === "transfer" ? targetAccount : null,
        ...(kind !== "transfer" && {
          counter_account_id: counterAccountId ? Number(counterAccountId) : null,
        }),
        amount: amountHalalas,
        description: description.trim(),
        reference: reference.trim() || null,
      },
      {
        onSuccess,
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-slate-900">قيد جديد</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 transition"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              التاريخ
            </label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          {/* Kind */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              النوع
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as TreasuryKind)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="in">وارد</option>
              <option value="out">صادر</option>
              <option value="transfer">تحويل</option>
            </select>
          </div>

          {/* Account */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              الحساب
            </label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value as TreasuryAccount)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="cash">نقدية</option>
              <option value="bank">بنك</option>
              <option value="cards">بطاقات</option>
              <option value="providers">مزودين</option>
            </select>
          </div>

          {kind !== "transfer" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                الحساب المقابل
              </label>
              <select
                value={counterAccountId}
                onChange={(event) => setCounterAccountId(event.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">جاري المالك</option>
                {counterAccounts.map((item) => (
                  <option key={item.id} value={item.id}>{item.code} — {item.name}</option>
                ))}
              </select>
              {accountsQuery.isError && (
                <p role="alert" className="mt-1 text-xs text-rose-600">تعذر تحميل الحسابات المقابلة: {accountsQuery.error.message}</p>
              )}
            </div>
          )}

          {/* Target Account (for transfers) */}
          {kind === "transfer" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                إلى حساب
              </label>
              <select
                value={targetAccount}
                onChange={(e) =>
                  setTargetAccount(e.target.value as TreasuryAccount)
                }
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-colors ${
                  targetAccount === account
                    ? "border-rose-300 bg-rose-50 focus:border-rose-500 focus:ring-rose-100"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
                }`}
              >
                <option value="cash">نقدية</option>
                <option value="bank">بنك</option>
                <option value="cards">بطاقات</option>
                <option value="providers">مزودين</option>
              </select>
              {targetAccount === account && (
                <p className="mt-1 text-xs text-rose-600">
                  ⚠️ يجب اختيار حساب مختلف عن الحساب المصدر
                </p>
              )}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              المبلغ (ر.س)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              الوصف
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
              required
            />
          </div>

          {/* Reference */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              المرجع (اختياري)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={createMut.isPending}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={
                createMut.isPending ||
                (kind === "transfer" && account === targetAccount)
              }
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {createMut.isPending ? "جاري الحفظ..." : "حفظ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
