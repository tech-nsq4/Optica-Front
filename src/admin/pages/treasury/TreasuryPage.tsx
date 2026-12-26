import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Loader2, Lock, Wallet } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useTreasurySummary } from "@/admin/hooks/useTreasury";
import { useTreasuryPage } from "./hooks/useTreasuryPage";
import {
  TreasuryHeader,
  TreasurySummaryCards,
  TreasuryEntriesTable,
  TreasurySettlementsTable,
  CreateEntryDialog,
  CreateSettlementDialog,
  LockPeriodDialog,
} from "./components";

// تنسيق المكونات الفرعية من الصفحة: كروت بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .treasury-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 1px 3px rgb(15 23 42 / 0.05), 0 8px 24px rgb(15 23 42 / 0.08) !important;
  }
  .treasury-page button:not(:disabled), .treasury-page select { cursor: pointer; }
  .treasury-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
  .treasury-header input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; cursor: pointer; }
  /* النوافذ المنبثقة: لا تتجاوز ارتفاع الشاشة */
  .treasury-dialog [class*="inset-0"] { overflow-y: auto; padding: 1rem; }
  .treasury-dialog [class*="max-w-"] {
    max-height: calc(100vh - 2rem);
    max-height: calc(100dvh - 2rem);
    overflow-y: auto;
    border-radius: 1rem;
    margin-block: auto;
  }
  /* العنوان موجود في الهيدر الملوّن */
  .treasury-header h1, .treasury-header h1 + p { display: none; }
`;

export function TreasuryPage() {
  const page = useTreasuryPage();
  const canView = useHasPermission("treasury.view");
  const canManage = useHasPermission("treasury.manage");
  const canLockPeriod = useHasPermission("settings.manage");
  const canPurchasePay = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const canCardSettle = canPurchasePay && canViewProfit;

  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [settlementDialogOpen, setSettlementDialogOpen] = useState(false);
  const [lockPeriodDialogOpen, setLockPeriodDialogOpen] = useState(false);

  const params = {
    from: page.fromDate || undefined,
    to: page.toDate || undefined,
  };

  const { data, isLoading, isFetching, isError } = useTreasurySummary(params);

  const summary = data?.data;

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض الخزينة</p>
      </div>
    );
  }

  return (
    <div className="treasury-page min-h-full w-full bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      {/* النوافذ المنبثقة خارج هذا العنصر حتى لا تتأثر بالمسافات */}
      <div className="space-y-5">
        <header className="relative flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-8 text-white sm:px-8">
          <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Wallet className="h-7 w-7" aria-hidden />
          </span>
          <div className="relative">
            <h1 className="text-3xl font-extrabold">الخزينة</h1>
            <p className="mt-1 text-sm text-indigo-200">متابعة حركة النقدية والتسويات</p>
          </div>
        </header>

        <div className="treasury-header">
          <TreasuryHeader
            fromDate={page.fromDate}
            toDate={page.toDate}
            isFetching={isFetching}
            isLoading={isLoading}
            onFromDateChange={page.setFromDate}
            onToDateChange={page.setToDate}
            onAddEntryClick={() => setEntryDialogOpen(true)}
            onAddSettlementClick={() => setSettlementDialogOpen(true)}
            onLockPeriodClick={() => setLockPeriodDialogOpen(true)}
            canManage={canManage}
            canCardSettle={canCardSettle}
            canLockPeriod={canLockPeriod}
          />
        </div>

        {isError && (
          <div role="alert" className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
            تعذّر تحميل بيانات الخزينة. تحقق من الاتصال وأعد المحاولة.
          </div>
        )}

        {isLoading && (
          <div className="flex h-64 items-center justify-center" role="status" aria-label="جاري التحميل">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        )}

        {!isLoading && summary && (
          <>
            <TreasurySummaryCards summary={summary} />

            {summary.locked_until && (
              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                <Lock className="h-5 w-5 shrink-0" aria-hidden />
                الفترة المحاسبية مقفلة حتى {summary.locked_until}
              </div>
            )}

            <TreasuryEntriesTable
              entries={summary.entries}
              canManage={canManage}
              lockedUntil={summary.locked_until ?? ""}
            />

            {summary.provider_settlements.length > 0 && (
              <TreasurySettlementsTable
                settlements={summary.provider_settlements}
                canManage={canManage}
              />
            )}
            {!!summary.card_settlements?.length && (
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <h2 className="font-bold text-slate-900">تسويات مدى والبطاقات</h2>
                  {canCardSettle && <Link to="/treasury/card-settlements" className="text-sm font-semibold text-indigo-700 hover:underline">عرض سجل التسويات</Link>}
                </div>
                <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">الشبكة</th><th className="px-4 py-3">التاريخ</th><th className="px-4 py-3">الإجمالي</th><th className="px-4 py-3">الصافي للبنك</th><th className="px-4 py-3">الحالة</th></tr></thead><tbody>{summary.card_settlements.map((item) => <tr key={item.id} className="border-t border-slate-100"><td className="px-4 py-3">{item.network_label}</td><td className="px-4 py-3">{item.settle_date}</td><td className="px-4 py-3">{(item.gross / 100).toFixed(2)} ر.س</td><td className="px-4 py-3 font-semibold">{(item.net_to_bank / 100).toFixed(2)} ر.س</td><td className="px-4 py-3">{item.voided ? "ملغاة" : "مسواة"}</td></tr>)}</tbody></table></div>
              </section>
            )}
          </>
        )}
      </div>

      <div className="treasury-dialog">
      {entryDialogOpen && (
        <CreateEntryDialog
          lockedUntil={summary?.locked_until ?? ""}
          onClose={() => setEntryDialogOpen(false)}
          onSuccess={() => setEntryDialogOpen(false)}
        />
      )}

      {settlementDialogOpen && (
        <CreateSettlementDialog
          lockedUntil={summary?.locked_until ?? ""}
          onClose={() => setSettlementDialogOpen(false)}
          onSuccess={() => setSettlementDialogOpen(false)}
        />
      )}
      {lockPeriodDialogOpen && (
        <LockPeriodDialog
          lockedUntil={summary?.locked_until ?? ""}
          onClose={() => setLockPeriodDialogOpen(false)}
          onSuccess={() => setLockPeriodDialogOpen(false)}
        />
      )}
      </div>
    </div>
  );
}
