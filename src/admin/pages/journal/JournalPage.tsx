import { useState, type FormEvent } from "react";
import { AlertCircle, BookOpen, Loader2, Lock, Plus } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  useAutomaticJournalStatus,
  useJournalIndex,
  useStartAutomaticJournal,
  useVoidJournalEntry,
} from "@/admin/hooks/useJournal";
import { useAppStore } from "@/shared/store/useAppStore";
import type { JournalEntry } from "@/admin/services/journal.service";
import { AccountsTable } from "./components";
import { ManualJournalEntryDialog } from "./components/ManualJournalEntryDialog";
import { Link } from "react-router-dom";

// تنسيق المكونات الفرعية من الصفحة: كروت بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .journal-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 1px 3px rgb(15 23 42 / 0.05), 0 8px 24px rgb(15 23 42 / 0.08) !important;
  }
  .journal-page button:not(:disabled), .journal-page select { cursor: pointer; }
  .journal-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;

const SOURCE_LABELS: Record<string, string> = {
  opening: "قيد افتتاحي",
  invoice: "فاتورة",
  order_delivery: "تسليم طلب",
  purchase_invoice: "فاتورة مشتريات",
  purchase_return: "مرتجع مشتريات",
  supplier_payment: "سداد مورد",
  stock_receipt: "استلام مخزون",
  stock_movement: "حركة مخزون",
  product_import: "استيراد منتجات",
  cost_assignment: "تكلفة أصناف قديمة",
  transfer: "تحويل فرع",
  expense: "مصروف",
  treasury_entry: "سند خزينة",
  provider_settlement: "تسوية مزود",
  card_settlement: "تسوية مدى / فيزا",
  employee_advance: "سلفة موظف",
  payroll: "استحقاق رواتب",
  payroll_payment: "صرف رواتب",
  fixed_asset: "أصل ثابت",
  fixed_asset_disposal: "استبعاد أصل",
  depreciation: "إهلاك",
  claim_payment: "تحصيل تأمين",
  claim_writeoff: "شطب مطالبة",
  year_closing: "إقفال سنة مالية",
  vat_closing: "إقفال ضريبة",
  vat_payment: "سداد ضريبة",
};

SOURCE_LABELS.vat_closing = "إقفال ضريبة القيمة المضافة";
SOURCE_LABELS.vat_payment = "سداد ضريبة القيمة المضافة";

function operationPath(entry: JournalEntry) {
  if (!entry.source_id) return null;
  switch (entry.source_type) {
    case "invoice":
      return `/invoices/${entry.source_id}`;
    case "order_delivery":
      return `/orders/${entry.source_id}`;
    case "purchase_invoice":
      return `/purchases/${entry.source_id}`;
    case "purchase_return":
      return `/purchase-returns/${entry.source_id}`;
    case "supplier_payment":
      return "/suppliers";
    case "stock_receipt":
    case "stock_movement":
      return "/inventory";
    case "product_import":
      return "/inventory/import";
    case "transfer":
      return "/transfers";
    case "expense":
      return `/expenses/${entry.source_id}`;
    case "treasury_entry":
    case "provider_settlement":
      return "/treasury";
    case "card_settlement":
      return "/treasury/card-settlements";
    case "year_closing":
      return "/journal/fiscal-years";
    case "vat_closing":
    case "vat_payment":
      return "/journal/vat-returns";
    case "cost_assignment":
      return "/inventory/unknown-cost";
    case "fixed_asset":
    case "fixed_asset_disposal":
    case "depreciation":
      return "/journal/fixed-assets";
    case "claim_payment":
    case "claim_writeoff":
      return "/insurance";
    case "employee_advance":
    case "payroll":
    case "payroll_payment":
      return "/journal/payroll";
    default:
      return null;
  }
}

function formatStartedAt(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function JournalEntriesTable({
  entries,
  lockedUntil,
}: {
  entries: JournalEntry[];
  lockedUntil: string;
}) {
  const canManage = useHasPermission("journal.manage");
  const [filter, setFilter] = useState<"all" | "manual" | "auto">("all");
  const [voidingEntry, setVoidingEntry] = useState<JournalEntry | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const voidEntry = useVoidJournalEntry();
  const visible = entries.filter(
    (entry) =>
      filter === "all" || (filter === "auto" ? entry.is_auto : !entry.is_auto),
  );
  if (!entries.length) return null;

  const handleVoid = (entry: JournalEntry) => {
    voidEntry.reset();
    setVoidReason("");
    setVoidingEntry(entry);
  };

  const submitVoid = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!voidingEntry || !voidReason.trim()) return;
    voidEntry.mutate(
      { id: voidingEntry.id, payload: { reason: voidReason.trim() } },
      { onSuccess: () => setVoidingEntry(null) },
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 className="font-bold text-slate-900">قيود اليومية</h2>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as typeof filter)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="all">كل القيود</option>
          <option value="manual">يدوي</option>
          <option value="auto">تلقائي</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">رقم القيد</th>
              <th className="px-4 py-3">التاريخ</th>
              <th className="px-4 py-3">البيان</th>
              <th className="px-4 py-3">المصدر</th>
              <th className="px-4 py-3">الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((entry) => {
              const path = operationPath(entry);
              const isSystemManagedEntry =
                entry.source_type === "vat_closing" ||
                entry.source_type === "vat_payment" ||
                entry.source_type === "cost_assignment";
              const sourceLabel = isSystemManagedEntry
                ? SOURCE_LABELS[entry.source_type as string] ?? "عملية ضريبية"
                : entry.is_auto
                ? entry.source_type
                  ? (SOURCE_LABELS[entry.source_type] ?? "قيد تلقائي")
                  : "قيد تلقائي"
                : "قيد يدوي";
              return (
                <tr
                  id={`journal-entry-${entry.id}`}
                  key={entry.id}
                  className="border-t border-slate-100"
                >
                  <td className="px-4 py-3 font-semibold">
                    {entry.number}
                    {entry.is_auto && (
                      <span className="mr-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                        تلقائي
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{entry.entry_date}</td>
                  <td className="px-4 py-3">
                    {entry.notes}
                    {entry.reverses_entry_id && (
                      <Link
                        to={`/journal/entries/${entry.reverses_entry_id}`}
                        className="mr-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                      >
                        عكس القيد #{entry.reverses_entry_id}
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3">{sourceLabel}</td>
                  <td className="px-4 py-3">
                    {(entry.is_auto && entry.source_type !== "opening") || isSystemManagedEntry ? (
                      path ? (
                        <a
                          className="font-semibold text-indigo-700 underline"
                          href={path}
                        >
                          فتح العملية
                        </a>
                      ) : (
                        <span className="text-slate-500">{sourceLabel}</span>
                      )
                    ) : canManage && !entry.voided_at && !isSystemManagedEntry ? (
                      <button
                        type="button"
                        disabled={voidEntry.isPending}
                        onClick={() => handleVoid(entry)}
                        className="rounded-lg bg-rose-50 px-3 py-1.5 text-rose-700 disabled:opacity-50"
                      >
                        إلغاء القيد
                      </button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {voidingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) =>
            event.target === event.currentTarget &&
            !voidEntry.isPending &&
            setVoidingEntry(null)
          }
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="void-journal-entry-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            dir="rtl"
          >
            <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 id="void-journal-entry-title" className="text-lg font-bold text-slate-900">
                  إلغاء القيد {voidingEntry.number}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  اكتب سبب الإلغاء لإكمال العملية.
                </p>
              </div>
              <button
                type="button"
                disabled={voidEntry.isPending}
                onClick={() => setVoidingEntry(null)}
                className="rounded-lg px-3 py-1 text-xl text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="إغلاق"
              >
                ×
              </button>
            </header>
            <form onSubmit={submitVoid} className="space-y-4 p-5">
              {lockedUntil && voidingEntry.entry_date <= lockedUntil && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                  تاريخ القيد داخل الفترة المقفولة حتى {lockedUntil}. قد يرفض السيرفر الإلغاء.
                </div>
              )}
              <label className="block text-sm font-semibold text-slate-700">
                سبب إلغاء القيد
                <textarea
                  autoFocus
                  required
                  minLength={1}
                  maxLength={1000}
                  value={voidReason}
                  onChange={(event) => setVoidReason(event.target.value)}
                  rows={3}
                  placeholder="اكتب السبب هنا"
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
              {voidEntry.isError && (
                <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  تعذر إلغاء القيد: {voidEntry.error?.message}
                </p>
              )}
              <footer className="flex justify-start gap-2 border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={!voidReason.trim() || voidEntry.isPending}
                  className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {voidEntry.isPending ? "جارٍ الإلغاء…" : "تأكيد الإلغاء"}
                </button>
                <button
                  type="button"
                  disabled={voidEntry.isPending}
                  onClick={() => setVoidingEntry(null)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700 disabled:opacity-50"
                >
                  رجوع
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export function JournalPage() {
  const canView = useHasPermission("journal.view");
  const canManageJournal = useHasPermission("journal.manage");
  const canManageSettings = useHasPermission("settings.manage");
  const canPay = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const isOwner = useAppStore(
    (state) => state.adminUser?.role?.is_owner === true,
  );
  const branchSession = useAppStore((state) => state.branchSession);
  const canUseCompanyFinance = isOwner || !!branchSession?.all_branches || !!branchSession?.is_system_admin;

  const { data, isLoading, isFetching, isError } = useJournalIndex();
  const autoStatus = useAutomaticJournalStatus();
  const startAutomatic = useStartAutomaticJournal();

  const accounts = data?.data.accounts ?? [];
  const entries = data?.data.entries ?? [];
  const lockedUntil = data?.data.locked_until ?? "";
  const autoStarted = autoStatus.data?.data.started ?? false;
  const [confirmStartOpen, setConfirmStartOpen] = useState(false);
  const [manualEntryOpen, setManualEntryOpen] = useState(false);

  if (!canView) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">
          ليس لديك صلاحية لعرض الحسابات المحاسبية
        </p>
      </div>
    );
  }

  return (
    <div
      className="journal-page min-h-full w-full space-y-5 bg-white p-4 sm:p-6"
      dir="rtl"
    >
      <style>{PAGE_STYLE}</style>

      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-8 text-white sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl"
        />
        <div className="relative flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <BookOpen className="h-7 w-7" aria-hidden />
          </span>
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold">
              دفتر اليومية
              {isFetching && !isLoading && (
                <Loader2
                  className="h-5 w-5 animate-spin"
                  aria-label="جاري التحديث"
                />
              )}
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              الحسابات المحاسبية وأرصدتها
            </p>
          </div>
        </div>
        <div className="relative z-10 flex w-max shrink-0 flex-nowrap items-center gap-3 sm:absolute sm:left-6 sm:top-1/2 sm:-translate-y-1/2">
          {!isLoading && !isError && (
            <div className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15">
              عدد الحسابات: {accounts.length}
            </div>
          )}
          {canPay && canViewProfit && (
            <Link
              to="/journal/fiscal-years"
              className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/20"
            >
              إقفال السنة المالية
            </Link>
          )}
          {canPay && canViewProfit && (
            <Link
              to="/journal/fixed-assets"
              className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/20"
            >
              الأصول الثابتة
            </Link>
          )}
          {canPay && canViewProfit && (
            <Link
              to="/journal/vat-returns"
              className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/20"
            >
              إقفال الضريبة
            </Link>
          )}
          {canUseCompanyFinance && (
            <Link
              to="/journal/bank-reconciliations"
              className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/20"
            >
              تسوية بنكية
            </Link>
          )}
        </div>
      </header>

      {isError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
          تعذّر تحميل بيانات الحسابات. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {lockedUntil && (
        <div className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          <Lock className="h-5 w-5 shrink-0" aria-hidden />
          الفترة المحاسبية مقفلة حتى {lockedUntil}
        </div>
      )}

      {autoStatus.isError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          تعذر تحميل حالة القيود التلقائية: {autoStatus.error.message}
        </div>
      )}

      {!autoStatus.isLoading && !autoStatus.isError && !autoStarted && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-900">
            {isOwner
              ? "ابدأ القيود التلقائية مرة واحدة لإنشاء الأرصدة الافتتاحية وربط العمليات المالية باليومية."
              : "القيود التلقائية لم تبدأ بعد — تواصل مع مالك الحساب."}
          </p>
          {isOwner && canManageSettings && (
            <button
              type="button"
              onClick={() => setConfirmStartOpen(true)}
              disabled={startAutomatic.isPending}
              className="rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {startAutomatic.isPending
                ? "جارٍ بدء القيود..."
                : "بدء القيود التلقائية"}
            </button>
          )}
          {startAutomatic.isError && !confirmStartOpen && (
            <p role="alert" className="w-full text-sm text-rose-700">
              {startAutomatic.error.message}
            </p>
          )}
        </section>
      )}

      {autoStarted && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          القيود التلقائية تعمل منذ{" "}
          <span dir="ltr">
            {formatStartedAt(autoStatus.data?.data.started_at)}
          </span>
          {autoStatus.data?.data.opening_entries.map((entry) => (
            <a
              key={entry.id}
              href={`/journal/entries/${entry.id}`}
              className="rounded-full bg-white px-3 py-1 text-xs ring-1 ring-emerald-200"
            >
              قيد افتتاحي {entry.number}
            </a>
          ))}
        </div>
      )}

      {canManageJournal && !isLoading && (
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => setManualEntryOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> قيد يدوي
          </button>
        </div>
      )}

      {isLoading ? (
        <div
          className="flex h-64 items-center justify-center"
          role="status"
          aria-label="جاري التحميل"
        >
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : (
        <>
          <JournalEntriesTable entries={entries} lockedUntil={lockedUntil} />
          <AccountsTable accounts={accounts} autoStarted={autoStarted} />
        </>
      )}

      {confirmStartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) =>
            event.target === event.currentTarget &&
            !startAutomatic.isPending &&
            setConfirmStartOpen(false)
          }
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-auto-journal-title"
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            dir="rtl"
          >
            <div className="bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-900 px-6 py-5 text-white">
              <h2
                id="start-auto-journal-title"
                className="text-xl font-extrabold"
              >
                بدء القيود التلقائية
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                راجع أثر العملية قبل تأكيدها
              </p>
            </div>
            <div className="space-y-4 p-6">
              <p className="text-sm leading-7 text-slate-700">
                هيتعمل قيد افتتاحي لكل فرع بالأرصدة الحالية: الصندوق، البنك،
                الشبكة، المخزون، العملاء، شركات التأمين، الأصول الثابتة ومجمع
                إهلاكها، والموردين. الفرق هيتسجل على رأس المال. بعد كده كل عملية
                هتعمل قيدها لوحدها.
              </p>
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-900">
                <Lock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                العملية مرة واحدة ومش بترجع. القيود الافتتاحية بتعكس الأرصدة
                الحالية لكل الفروع.
              </div>
              {startAutomatic.isError && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {startAutomatic.error.message}
                </p>
              )}
              <div className="flex flex-wrap justify-start gap-2 pt-1">
                <button
                  type="button"
                  disabled={startAutomatic.isPending}
                  onClick={() => setConfirmStartOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  رجوع
                </button>
                <button
                  type="button"
                  disabled={startAutomatic.isPending}
                  onClick={() =>
                    startAutomatic.mutate(undefined, {
                      onSuccess: () => setConfirmStartOpen(false),
                    })
                  }
                  className="rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {startAutomatic.isPending
                    ? "جارٍ بدء القيود..."
                    : "تأكيد وبدء القيود"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
      {manualEntryOpen && (
        <ManualJournalEntryDialog
          accounts={accounts}
          onClose={() => setManualEntryOpen(false)}
        />
      )}
    </div>
  );
}
