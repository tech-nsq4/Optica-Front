import { useState } from "react";
import { Trash2, ArrowDownRight, ArrowUpRight, ArrowLeftRight } from "lucide-react";
import { useDeleteTreasuryEntry } from "@/admin/hooks/useTreasury";
import { timeZoneForApiValue } from "@/shared/utils/date";
import type { TreasuryEntry } from "@/admin/services/treasury.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number | undefined | null): string {
  if (halalas === undefined || halalas === null || isNaN(halalas)) {
    return "0.00";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  }).format(new Date(dateStr));
}

const ACCOUNT_LABELS: Record<string, string> = {
  cash: "نقدية",
  bank: "بنك",
  cards: "بطاقات",
  providers: "مزودين",
};

const KIND_LABELS: Record<string, { label: string; icon: any; color: string }> = {
  in: { label: "وارد", icon: ArrowDownRight, color: "text-emerald-600" },
  out: { label: "صادر", icon: ArrowUpRight, color: "text-rose-600" },
  transfer: { label: "تحويل", icon: ArrowLeftRight, color: "text-indigo-600" },
};

export function TreasuryEntriesTable({
  entries,
  canManage,
  lockedUntil,
}: {
  entries: TreasuryEntry[];
  canManage: boolean;
  lockedUntil: string;
}) {
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const deleteMut = useDeleteTreasuryEntry();

  const handleDelete = (id: number) => {
    const entry = entries.find((item) => item.id === id);
    if (entry && lockedUntil && entry.entry_date <= lockedUntil &&
      !window.confirm(`تاريخ القيد ${entry.entry_date} داخل الفترة المقفولة حتى ${lockedUntil}. السيرفر قد يرفض الحذف. هل تريد المتابعة؟`)) return;
    deleteMut.mutate(id, {
      onSuccess: () => setConfirmDelete(null),
    });
  };

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-3">قيود الخزينة</h2>
      <div
        className="rounded-2xl bg-white overflow-hidden border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-200">
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  التاريخ
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  النوع
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  الحساب
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  الوصف
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-700">
                  المبلغ
                </th>
                {canManage && (
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-700 w-24">
                    إجراءات
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => {
                const kind = KIND_LABELS[entry.kind];
                const KindIcon = kind.icon;
                
                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-5 py-4 text-sm text-slate-700 whitespace-nowrap">
                      {formatDate(entry.entry_date)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${kind.color}`}>
                        <KindIcon className="h-3.5 w-3.5" />
                        {kind.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-700">
                      {ACCOUNT_LABELS[entry.account]}
                      {entry.target_account && (
                        <span className="text-slate-400">
                          {" ← "}{ACCOUNT_LABELS[entry.target_account]}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-700 max-w-[280px]">
                      <div className="truncate" title={entry.description}>
                        {entry.description}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatAmount(entry.amount)}
                      <span className="text-slate-500 mr-1">ر.س</span>
                    </td>
                    {canManage && (
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => setConfirmDelete(entry.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation */}
      {confirmDelete !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-slate-900 mb-2">
              حذف القيد
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              هل أنت متأكد من حذف هذا القيد؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleteMut.isPending}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={deleteMut.isPending}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleteMut.isPending ? "جاري الحذف..." : "حذف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
