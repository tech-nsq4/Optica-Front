import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  ChevronLeft,
  FileSpreadsheet,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  useAccounts,
  useAutomaticJournalStatus,
  useAutoMatchBankReconciliation,
  useBankReconciliation,
  useBankReconciliations,
  useClearBankReconciliationLine,
  useCloseBankReconciliation,
  useDeleteBankReconciliation,
  useMatchBankReconciliation,
  useReopenBankReconciliation,
  useUnclearBankReconciliationLine,
  useUnmatchBankReconciliation,
} from "@/admin/hooks/useJournal";
import type { BankBookLine } from "@/admin/services/journal.service";
import { useAppStore } from "@/shared/store/useAppStore";
import { todayBusinessDateKey } from "@/shared/utils/date";
import { BankReconciliationModal } from "./BankReconciliationModal";
import { BankReconciliationUploadDialog } from "./BankReconciliationUploadDialog";
import { latestForAccount, money } from "./bankReconciliation.utils";

export function BankReconciliationPage() {
  const { id: rawId } = useParams();
  const id = rawId && /^\d+$/.test(rawId) ? Number(rawId) : null;
  const navigate = useNavigate();
  const canView = useHasPermission("journal.view");
  const canManage = useHasPermission("journal.manage");
  const session = useAppStore((state) => state.branchSession);
  const isOwner = useAppStore(
    (state) => state.adminUser?.role?.is_owner === true,
  );
  const companyScope =
    isOwner || !!session?.all_branches || !!session?.is_system_admin;
  const allowed = canView && companyScope;
  const listQuery = useBankReconciliations(allowed);
  const detailQuery = useBankReconciliation(id, allowed && id !== null);
  const accountsQuery = useAccounts(allowed);
  const autoStatus = useAutomaticJournalStatus();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedStatement, setSelectedStatement] = useState<number | null>(
    null,
  );
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [clearTarget, setClearTarget] = useState<BankBookLine | null>(null);
  const [clearReason, setClearReason] = useState("");
  const [error, setError] = useState("");
  const detail = detailQuery.data?.data;
  const reconciliations = listQuery.data?.data.reconciliations ?? [];
  const statementLinesCount = reconciliations.reduce(
    (total, item) => total + item.lines_count,
    0,
  );
  const matchedLinesCount = reconciliations.reduce(
    (total, item) => total + item.matched_lines_count,
    0,
  );
  const record = detail?.reconciliation;
  const latest = record
    ? latestForAccount(reconciliations, record.account.id)
    : undefined;
  const isLatest = !!record && latest?.id === record.id;
  const isClosed = record?.status === "closed";
  const periodEnded = !!record && record.period_to < todayBusinessDateKey();
  const autoMatch = useAutoMatchBankReconciliation();
  const match = useMatchBankReconciliation();
  const unmatch = useUnmatchBankReconciliation();
  const clear = useClearBankReconciliationLine();
  const unclear = useUnclearBankReconciliationLine();
  const close = useCloseBankReconciliation();
  const reopen = useReopenBankReconciliation();
  const remove = useDeleteBankReconciliation();
  const summary = detail?.summary;
  const matchingLines = detail?.statement_lines ?? [];
  const outstanding = detail?.outstanding_book_lines ?? [];
  const selectedStatementLine = matchingLines.find(
    (line) => line.id === selectedStatement,
  );
  const selectedBookLine = outstanding.find((line) => line.id === selectedBook);
  const matchingReady =
    !!selectedStatementLine &&
    !selectedStatementLine.book_line &&
    !!selectedBookLine &&
    selectedStatementLine.amount === selectedBookLine.amount;
  const anyPending =
    autoMatch.isPending ||
    match.isPending ||
    unmatch.isPending ||
    clear.isPending ||
    unclear.isPending ||
    close.isPending ||
    reopen.isPending ||
    remove.isPending;
  if (!allowed)
    return (
      <div
        dir="rtl"
        className="m-6 rounded-2xl bg-rose-50 p-5 text-sm font-semibold text-rose-800"
      >
        تتطلب التسوية البنكية صلاحية عرض اليومية، وحساب المالك أو مستخدمًا لديه
        صلاحية كل الفروع.
      </div>
    );
  if (rawId && !id)
    return (
      <div dir="rtl" className="p-8 text-center text-rose-700">
        رقم التسوية غير صالح.
      </div>
    );

  const run = (action: () => void) => {
    setError("");
    action();
  };
  const closeMonth = () => {
    if (
      !record ||
      !summary ||
      summary.difference !== 0 ||
      !periodEnded ||
      !isLatest
    )
      return;
    if (
      window.confirm(
        "تأكيد إقفال تسوية هذا الشهر؟ بعد الإقفال لن يمكن تعديل المطابقات.",
      )
    )
      run(() =>
        close.mutate(record.id, {
          onError: (cause) => setError(cause.message),
        }),
      );
  };
  const reopenMonth = () => {
    if (!record || !isLatest) return;
    if (window.confirm("تأكيد إعادة فتح هذه التسوية؟"))
      run(() =>
        reopen.mutate(record.id, {
          onError: (cause) => setError(cause.message),
        }),
      );
  };
  const deleteMonth = () => {
    if (!record || !isLatest || isClosed) return;
    if (
      window.confirm(
        "حذف التسوية وسطور كشف البنك؟ القيود اليومية نفسها لن تتأثر.",
      )
    )
      remove.mutate(record.id, {
        onSuccess: () => navigate("/journal/bank-reconciliations"),
        onError: (cause) => setError(cause.message),
      });
  };

  return (
    <main dir="rtl" className="space-y-6 p-4 sm:p-6 lg:p-7">
      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-gradient-to-l from-violet-800 via-indigo-700 to-indigo-900 px-5 py-6 text-white shadow-sm sm:px-7">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <Banknote size={24} strokeWidth={1.8} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">التسوية البنكية</h1>
            <p className="mt-1 text-sm text-indigo-100">
              رفع كشف البنك ومطابقة الحركات مع قيود اليومية
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-white/95">
            <FileSpreadsheet size={16} />
            عدد التسويات: {reconciliations.length}
          </span>
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/15"
          >
            <ArrowRight size={18} /> قيود اليومية
          </Link>
        </div>
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
        >
          {error}
        </p>
      )}
      {listQuery.isError && !id && (
        <p
          role="alert"
          className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          تعذر تحميل قائمة التسويات: {listQuery.error.message}
        </p>
      )}
      {accountsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          تعذر تحميل الحسابات البنكية: {accountsQuery.error.message}
        </p>
      )}
      {!id ? (
        <>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm sm:px-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">كشوف البنك</h2>
              <p className="mt-1 text-sm text-slate-500">
                كل حساب بنكي له تسويات شهرية مستقلة.
              </p>
            </div>
            <button
              type="button"
              disabled={!canManage || accountsQuery.isLoading}
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} /> رفع كشف جديد
            </button>
          </section>
          {listQuery.isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-indigo-600" />
            </div>
          ) : !reconciliations.length ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-slate-500 shadow-sm">
              <FileSpreadsheet
                className="mx-auto mb-3 text-slate-300"
                size={36}
              />
              لا توجد تسويات بنكية حتى الآن.
            </div>
          ) : (
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 text-sm">
                <span className="font-semibold text-slate-700">ملخص الكشوف</span>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                  <span className="text-slate-500">
                    إجمالي الحركات: <b className="text-slate-800">{statementLinesCount}</b>
                  </span>
                  <span className="text-slate-500">
                    الحركات المطابقة: <b className="text-indigo-700">{matchedLinesCount}</b>
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-right text-sm">
                  <thead className="bg-slate-50/80 text-xs text-slate-500">
                    <tr>
                      {[
                        "الشهر",
                        "الحساب",
                        "الرصيد الافتتاحي",
                        "رصيد آخر الكشف",
                        "المطابقة",
                        "الحالة",
                        "",
                      ].map((heading) => (
                        <th key={heading} className="px-4 py-3.5 font-semibold">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reconciliations.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-100 transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-4 font-bold">{item.month}</td>
                        <td className="px-4 py-4">
                          {item.account.code} — {item.account.name}
                        </td>
                        <td className="px-4 py-4">
                          {money(item.statement_opening)}
                        </td>
                        <td className="px-4 py-4">
                          {money(item.statement_closing)}
                        </td>
                        <td className="px-4 py-4">
                          {item.matched_lines_count} / {item.lines_count}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === "closed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
                          >
                            {item.status === "closed" ? "مقفولة" : "مفتوحة"}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            className="font-semibold text-indigo-700 hover:text-indigo-900 hover:underline"
                            to={`/journal/bank-reconciliations/${item.id}`}
                          >
                            فتح التفاصيل{" "}
                            <ChevronLeft className="inline" size={16} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {uploadOpen && (
            <BankReconciliationUploadDialog
              accounts={accountsQuery.data?.data.accounts ?? []}
              history={reconciliations}
              automaticStarted={autoStatus.data?.data.started === true}
              onClose={() => setUploadOpen(false)}
            />
          )}
        </>
      ) : detailQuery.isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-600" />
        </div>
      ) : detailQuery.isError || !detail || !record || !summary ? (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-rose-700">
          تعذر تحميل تفاصيل التسوية
          {detailQuery.error instanceof Error
            ? `: ${detailQuery.error.message}`
            : "."}
          <Link
            className="mr-3 font-bold underline"
            to="/journal/bank-reconciliations"
          >
            العودة للقائمة
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/journal/bank-reconciliations"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ArrowRight size={16} /> كل التسويات
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-2 text-sm font-semibold ${isClosed ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-amber-100 bg-amber-50 text-amber-800"}`}
              >
                {isClosed ? "الشهر مقفول" : "الشهر مفتوح"}
              </span>
              {canManage && !isClosed && (
                <button
                  type="button"
                  disabled={anyPending}
                  onClick={() =>
                    run(() =>
                      autoMatch.mutate(record.id, {
                        onError: (cause) => setError(cause.message),
                      }),
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
                >
                  <RefreshCw size={16} /> مطابقة تلقائية
                </button>
              )}
              {canManage &&
                isLatest &&
                (isClosed ? (
                  <button
                    type="button"
                    disabled={anyPending}
                    onClick={reopenMonth}
                    className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 disabled:opacity-50"
                  >
                    إعادة فتح الشهر
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={
                        anyPending || summary.difference !== 0 || !periodEnded
                      }
                      title={
                        !periodEnded
                          ? "لا يمكن إقفال الشهر قبل انتهائه"
                          : summary.difference !== 0
                            ? "يجب أن يصبح الفرق صفرًا أولًا"
                            : ""
                      }
                      onClick={closeMonth}
                      className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      إقفال الشهر
                    </button>
                    <button
                      type="button"
                      disabled={anyPending}
                      onClick={deleteMonth}
                      className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      حذف
                    </button>
                  </>
                ))}
            </div>
          </div>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["رصيد أول الكشف", summary.statement_opening],
              ["رصيد آخر الكشف", summary.statement_closing],
              ["إيداعات معلّقة", summary.outstanding_deposits],
              ["مسحوبات معلّقة", summary.outstanding_withdrawals],
              ["الرصيد المعدّل للبنك", summary.adjusted_bank_balance],
              ["رصيد الدفاتر", summary.book_balance],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-xl font-extrabold text-slate-900">
                  {money(Number(value))}
                </p>
              </div>
            ))}
            <div
              className={`rounded-2xl border p-5 shadow-sm ${summary.difference === 0 ? "border-emerald-200 bg-emerald-50/70" : "border-rose-200 bg-rose-50/70"}`}
            >
              <p className="text-sm">الفرق</p>
              <p
                className={`mt-2 text-xl font-extrabold ${summary.difference === 0 ? "text-emerald-800" : "text-rose-700"}`}
              >
                {money(summary.difference)}
              </p>
            </div>
          </section>
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div>
                  <h2 className="font-extrabold">سطور كشف البنك</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {record.account.name} · {record.month}
                  </p>
                </div>
                {selectedStatementLine && selectedBookLine && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${matchingReady ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                  >
                    {matchingReady ? "المبلغ متطابق" : "المبلغ مختلف"}
                  </span>
                )}
              </div>
              <div className="max-h-[560px] overflow-auto">
                {matchingLines.length ? (
                  matchingLines.map((line) => (
                    <article
                      key={line.id}
                      className={`border-b border-slate-100 p-4 ${line.book_line ? "bg-emerald-50/40" : ""}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            aria-label={`اختيار سطر كشف ${line.id}`}
                            type="radio"
                            name="statement-line"
                            disabled={
                              !canManage || isClosed || !!line.book_line
                            }
                            checked={selectedStatement === line.id}
                            onChange={() => setSelectedStatement(line.id)}
                            className="mt-1 accent-indigo-600"
                          />
                          <div>
                            <p className="font-bold">{line.description}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {line.line_date}
                              {line.reference ? ` · ${line.reference}` : ""}
                            </p>
                            {line.book_line && (
                              <Link
                                to={`/journal?entry=${line.book_line.entry_id}#journal-entry-${line.book_line.entry_id}`}
                                className="mt-1 inline-block text-xs font-semibold text-indigo-700 underline"
                              >
                                القيد {line.book_line.entry_number}
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="text-left">
                          <p
                            className={`font-extrabold ${line.amount < 0 ? "text-rose-700" : "text-emerald-700"}`}
                          >
                            {money(line.amount)}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${line.match_type ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-600"}`}
                          >
                            {line.match_type === "auto"
                              ? "مطابقة تلقائية"
                              : line.match_type === "manual"
                                ? "مطابقة يدوية"
                                : "غير مطابق"}
                          </span>
                          {canManage && !isClosed && line.book_line && (
                            <button
                              type="button"
                              disabled={anyPending}
                              onClick={() =>
                                run(() =>
                                  unmatch.mutate(
                                    {
                                      id: record.id,
                                      payload: { statement_line_id: line.id },
                                    },
                                    {
                                      onError: (cause) =>
                                        setError(cause.message),
                                    },
                                  ),
                                )
                              }
                              className="mr-2 text-xs font-bold text-rose-700 underline disabled:opacity-50"
                            >
                              فك المطابقة
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="p-10 text-center text-slate-500">
                    لا توجد سطور في الكشف.
                  </p>
                )}
              </div>
            </section>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-4">
                <h2 className="font-extrabold">قيود البنك المعلّقة</h2>
                <p className="mt-1 text-xs text-slate-500">
                  حدد سطرًا من الكشف وسطرًا من الدفاتر بالمبلغ والإشارة نفسيهما.
                </p>
              </div>
              <div className="max-h-[560px] overflow-auto">
                {outstanding.length ? (
                  outstanding.map((line) => (
                    <article
                      key={line.id}
                      className="flex items-start justify-between gap-3 border-b border-slate-100 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <input
                          aria-label={`اختيار القيد ${line.entry_number}`}
                          type="radio"
                          name="book-line"
                          disabled={!canManage || isClosed}
                          checked={selectedBook === line.id}
                          onChange={() => setSelectedBook(line.id)}
                          className="mt-1 accent-indigo-600"
                        />
                        <div>
                          <Link
                            to={`/journal?entry=${line.entry_id}#journal-entry-${line.entry_id}`}
                            className="font-bold text-indigo-700 underline"
                          >
                            {line.entry_number}
                          </Link>
                          <p className="mt-1 text-sm">{line.description}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {line.entry_date}
                            {line.source_type
                              ? ` · ${line.source_type}`
                              : " · قيد يدوي"}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p
                          className={`font-extrabold ${line.amount < 0 ? "text-rose-700" : "text-emerald-700"}`}
                        >
                          {money(line.amount)}
                        </p>
                        {canManage && !isClosed && (
                          <button
                            type="button"
                            disabled={anyPending}
                            onClick={() => {
                              setClearTarget(line);
                              setClearReason("");
                            }}
                            className="mt-2 text-xs font-bold text-slate-600 underline"
                          >
                            تعليم مُسوّى
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="p-10 text-center text-slate-500">
                    لا توجد قيود بنكية معلّقة.
                  </p>
                )}
              </div>
              {canManage && !isClosed && (
                <div className="border-t border-slate-100 p-4">
                  <button
                    type="button"
                    disabled={!matchingReady || anyPending}
                    onClick={() =>
                      selectedStatement &&
                      selectedBook &&
                      run(() =>
                        match.mutate(
                          {
                            id: record.id,
                            payload: {
                              statement_line_id: selectedStatement,
                              journal_line_id: selectedBook,
                            },
                          },
                          {
                            onSuccess: () => {
                              setSelectedBook(null);
                              setSelectedStatement(null);
                            },
                            onError: (cause) => setError(cause.message),
                          },
                        ),
                      )
                    }
                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    مطابقة السطرين المحددين
                  </button>
                  {selectedStatementLine &&
                    selectedBookLine &&
                    !matchingReady && (
                      <p className="mt-2 text-center text-xs text-rose-700">
                        لا يمكن المطابقة إلا إذا تطابق المبلغ والإشارة تمامًا.
                      </p>
                    )}
                </div>
              )}
            </section>
          </div>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4">
              <h2 className="font-extrabold">قيود معلّمة كمُسوّاة</h2>
            </div>
            {detail.cleared_book_lines.length ? (
              <div className="divide-y divide-slate-100">
                {detail.cleared_book_lines.map((line) => (
                  <div
                    key={line.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-bold">
                        {line.entry_number} — {line.description}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {line.reason || "بدون سبب"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <strong>{money(line.amount)}</strong>
                      {canManage && !isClosed && (
                        <button
                          type="button"
                          disabled={anyPending}
                          onClick={() =>
                            run(() =>
                              unclear.mutate(
                                {
                                  id: record.id,
                                  payload: { journal_line_id: line.id },
                                },
                                { onError: (cause) => setError(cause.message) },
                              ),
                            )
                          }
                          className="text-sm font-bold text-indigo-700 underline disabled:opacity-50"
                        >
                          إلغاء التعليم
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-8 text-center text-slate-500">
                لا توجد قيود معلّمة كمُسوّاة.
              </p>
            )}
          </section>
          {!isLatest && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              الإقفال أو إعادة الفتح أو الحذف متاح لآخر شهر مسجل لهذا الحساب
              فقط.
            </p>
          )}
          {!periodEnded && !isClosed && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              يمكن إقفال الشهر بعد انتهاء فترة الكشف فقط.
            </p>
          )}
          {clearTarget && (
            <BankReconciliationModal
              title="تعليم القيد كمُسوّى"
              onClose={() => setClearTarget(null)}
            >
              <p className="text-sm text-slate-600">
                {clearTarget.entry_number} — {clearTarget.description}
              </p>
              <label className="mt-4 block text-sm font-semibold">
                السبب (اختياري)
                <textarea
                  maxLength={255}
                  rows={3}
                  value={clearReason}
                  onChange={(event) => setClearReason(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-400"
                />
              </label>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setClearTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={clear.isPending}
                  onClick={() =>
                    clear.mutate(
                      {
                        id: record.id,
                        payload: {
                          journal_line_id: clearTarget.id,
                          ...(clearReason.trim()
                            ? { reason: clearReason.trim() }
                            : {}),
                        },
                      },
                      {
                        onSuccess: () => setClearTarget(null),
                        onError: (cause) => setError(cause.message),
                      },
                    )
                  }
                  className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-50"
                >
                  تأكيد التعليم
                </button>
              </div>
            </BankReconciliationModal>
          )}
        </>
      )}
    </main>
  );
}
