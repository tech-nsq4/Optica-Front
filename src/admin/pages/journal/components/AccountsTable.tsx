import { useState } from "react";
import { Pencil } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { LedgerAccount } from "@/admin/services/journal.service";
import { EditAccountDialog } from "./EditAccountDialog";

function formatAmount(halalas: number | undefined | null): string {
  if (halalas === undefined || halalas === null || isNaN(halalas)) {
    return "0.00";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

const TYPE_LABELS: Record<string, string> = {
  asset: "أصول",
  liability: "خصوم",
  equity: "حقوق ملكية",
  revenue: "إيرادات",
  expense: "مصروفات",
};

// لون مميز لكل نوع حساب (شريط جانبي + شارة العنوان)
const TYPE_STYLES: Record<string, { bar: string; badge: string }> = {
  asset: { bar: "border-r-blue-600", badge: "bg-blue-50 text-blue-800 border-blue-200" },
  liability: { bar: "border-r-rose-600", badge: "bg-rose-50 text-rose-800 border-rose-200" },
  equity: { bar: "border-r-purple-600", badge: "bg-purple-50 text-purple-800 border-purple-200" },
  revenue: { bar: "border-r-emerald-600", badge: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  expense: { bar: "border-r-amber-600", badge: "bg-amber-50 text-amber-800 border-amber-200" },
};

const DEFAULT_STYLE = {
  bar: "border-r-slate-400",
  badge: "bg-slate-50 text-slate-700 border-slate-200",
};

const TH =
  "border border-slate-300 px-4 py-3 text-right text-xs font-bold text-slate-800 bg-slate-100 whitespace-nowrap";
const TD = "border border-slate-300 px-4 py-2.5 text-sm";
const TD_NUM = `${TD} tabular-nums whitespace-nowrap`;

function Amount({ value, strong }: { value: number | undefined | null; strong?: boolean }) {
  const negative = typeof value === "number" && value < 0;
  return (
    <span
      dir="ltr"
      className={`flex items-baseline justify-end gap-1.5 ${strong ? "font-bold" : ""} ${
        negative ? "text-rose-700" : strong ? "text-slate-900" : "text-slate-700"
      }`}
    >
      <span className="text-[11px] font-normal text-slate-500">ر.س</span>
      <span>{formatAmount(value)}</span>
    </span>
  );
}

export function AccountsTable({ accounts, autoStarted = false }: { accounts: LedgerAccount[]; autoStarted?: boolean }) {
  const canManage = useHasPermission("journal.manage");
  const [editingAccount, setEditingAccount] = useState<LedgerAccount | null>(null);
  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-sm text-slate-500">لا توجد حسابات</p>
      </div>
    );
  }

  // Group accounts by type
  const grouped = accounts.reduce((acc, account) => {
    if (!acc[account.type]) acc[account.type] = [];
    acc[account.type].push(account);
    return acc;
  }, {} as Record<string, LedgerAccount[]>);

  return (
    <div className="space-y-8">
      {autoStarted && <style>{`.account-table-auto th:nth-child(4), .account-table-auto td:nth-child(4) { display: none; }`}</style>}
      {Object.entries(grouped).map(([type, typeAccounts]) => {
        const style = TYPE_STYLES[type] ?? DEFAULT_STYLE;

        return (
          <section key={type}>
            <div className="mb-2 flex items-center gap-3">
              <h2 className="text-base font-bold text-slate-900">
                {TYPE_LABELS[type] || type}
              </h2>
              <span
                className={`rounded border px-2 py-0.5 text-xs font-medium tabular-nums ${style.badge}`}
              >
                {typeAccounts.length} حساب
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
              <div className="overflow-x-auto">
                <table className={`w-full border-collapse ${autoStarted ? "account-table-auto" : ""}`}>
                  <thead className="sticky top-0 z-10">
                    <tr>
                      <th className={`${TH} w-28`}>الرمز</th>
                      <th className={TH}>اسم الحساب</th>
                      <th className={`${TH} w-28 text-center`}>النوع</th>
                      <th className={`${TH} `}>الرصيد التشغيلي</th>
                      <th className={`${TH} text-left`}>رصيد القيود</th>
                      <th className={`${TH} `}>الرصيد الكلي</th>
                      {canManage && <th className={`${TH} w-20 text-center`}>إجراء</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {typeAccounts.map((account, index) => (
                      <tr
                        key={account.id}
                        className={`transition-colors hover:bg-blue-50/60 ${
                          account.group
                            ? "bg-slate-100 font-semibold"
                            : index % 2 === 0
                            ? "bg-white"
                            : "bg-slate-50/70"
                        }`}
                      >
                        <td
                          className={`${TD} border-r-4 font-mono text-slate-700 whitespace-nowrap ${
                            account.group ? style.bar : "border-r-transparent"
                          }`}
                        >
                          {account.code}
                        </td>
                        <td
                          className={`${TD} ${
                            account.group ? "text-slate-900" : "text-slate-800"
                          }`}
                        >
                          {account.name}
                        </td>
                        <td className={`${TD} text-center`}>
                          <span
                            className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${
                              account.group
                                ? style.badge
                                : "bg-white text-slate-600 border-slate-300"
                            }`}
                          >
                            {account.group ? "مجموعة" : "حساب"}
                          </span>
                        </td>
                        <td className={TD_NUM}>
                          <Amount value={account.operational} />
                        </td>
                        <td className={TD_NUM}>
                          <Amount value={account.journal_balance} />
                        </td>
                        <td className={`${TD_NUM} bg-slate-100/70`}>
                          <Amount value={account.balance} strong />
                        </td>
                        {canManage && <td className={`${TD} text-center`}>
                          <button type="button" onClick={() => setEditingAccount(account)} aria-label={`تعديل الحساب ${account.name}`} className="rounded-lg p-2 text-indigo-700 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button>
                        </td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      })}
      {editingAccount && <EditAccountDialog account={editingAccount} accounts={accounts} onClose={() => setEditingAccount(null)} />}
    </div>
  );
}
