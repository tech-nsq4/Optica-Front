import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  LockKeyhole,
  RotateCcw,
  X,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  useCloseFiscalYear,
  useFiscalYearPreview,
  useFiscalYears,
  useReopenFiscalYear,
} from "@/admin/hooks/useJournal";
import { useAppStore } from "@/shared/store/useAppStore";
import type { FiscalYearClosing } from "@/admin/services/journal.service";

const money = (value: number) => {
  const amount = value / 100;
  return `${amount < 0 ? "−" : ""}${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
        dateStyle: "medium",
        timeZone: "Africa/Cairo",
      }).format(new Date(value))
    : "—";

export function FiscalYearClosingPage() {
  const canPay = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const canView = canPay && canViewProfit;
  const canManageSettings = useHasPermission("settings.manage");
  const user = useAppStore((state) => state.adminUser);
  const branchSession = useAppStore((state) => state.branchSession);
  const isOwner = user?.role?.is_owner === true;
  const hasAllBranches =
    !!branchSession?.all_branches || !!branchSession?.is_system_admin;
  const canClose = canManageSettings && (isOwner || hasAllBranches);
  const yearsQuery = useFiscalYears(canView);
  const close = useCloseFiscalYear();
  const reopen = useReopenFiscalYear();
  const data = yearsQuery.data?.data;
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [reopenTarget, setReopenTarget] = useState<FiscalYearClosing | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState("");
  const year = data?.next_year ?? null;
  const previewQuery = useFiscalYearPreview(year, previewOpen);
  const latestClosedYear = useMemo(
    () =>
      Math.max(
        0,
        ...(data?.closings
          .filter((item) => item.status === "closed")
          .map((item) => item.year) ?? []),
      ),
    [data?.closings],
  );

  if (!canView)
    return (
      <main dir="rtl" className="p-8">
        <div
          role="alert"
          className="mx-auto max-w-3xl rounded-2xl bg-rose-50 p-5 font-semibold text-rose-800"
        >
          لا تملك الصلاحيات المطلوبة لعرض إقفال السنة المالية.
        </div>
      </main>
    );

  return (
    <main
      dir="rtl"
      className="fiscal-year-page min-h-full space-y-6 bg-slate-50 p-4 sm:p-6"
    >
      <style>{`.fiscal-year-page button:not(:disabled){cursor:pointer}.fiscal-year-page tbody tr:hover{background:rgb(238 242 255 / .65)}`}</style>
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-950 p-6 text-white shadow-sm">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
            <LockKeyhole size={27} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">إقفال السنة المالية</h1>
            <p className="mt-1 text-sm text-indigo-100">
              مراجعة نتيجة السنة وإقفالها على الأرباح المرحّلة
            </p>
          </div>
        </div>
        <Link
          to="/journal"
          className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/20"
        >
          <ArrowLeft size={17} />
          دفتر اليومية
        </Link>
      </header>
      {yearsQuery.isError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700"
        >
          <AlertCircle size={18} />
          تعذر تحميل سجل السنوات المالية: {yearsQuery.error.message}
        </div>
      )}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-slate-500">
            السنة المالية التالية
          </p>
          <p className="mt-1 text-lg font-extrabold text-slate-900">
            {year !== null
              ? `السنة ${year} جاهزة للإقفال`
              : "مفيش سنة جاهزة للإقفال"}
          </p>
          {data?.closed_through && (
            <p className="mt-1 text-sm text-slate-500">
              آخر تاريخ مقفول: {data.closed_through}
            </p>
          )}
        </div>
        {year !== null && canClose && (
          <button
            type="button"
            onClick={() => {
              setLocalError("");
              setConfirmClose(false);
              setPreviewOpen(true);
            }}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
          >
            إقفال السنة {year}
          </button>
        )}
        {year !== null && !canClose && (
          <p className="max-w-md text-sm text-slate-500">
            يلزم صلاحية settings.manage وإمكانية الوصول لكل الفروع لإقفال السنة.
          </p>
        )}
      </section>
      {yearsQuery.isLoading ? (
        <div
          role="status"
          className="flex justify-center rounded-2xl bg-white p-14"
        >
          <Loader2 className="animate-spin text-indigo-600" />
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-900">سجل إقفالات السنوات</h2>
            <p className="mt-1 text-sm text-slate-500">
              السجل يعرض الإقفالات وإعادات الفتح
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-right text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {[
                    "السنة",
                    "الحالة",
                    "صافي الربح",
                    "تاريخ الإقفال",
                    "أُقفلت بواسطة",
                    "تاريخ إعادة الفتح",
                    "فُتحت بواسطة / السبب",
                    "الإجراء",
                  ].map((item) => (
                    <th key={item} className="px-4 py-3 font-semibold">
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.closings ?? []).map((item) => (
                  <tr key={item.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-bold">{item.year}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.status === "closed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {item.status === "closed" ? "مقفولة" : "أُعيد فتحها"}
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3 font-semibold tabular-nums ${item.net_profit < 0 ? "text-rose-700" : "text-slate-900"}`}
                    >
                      {money(item.net_profit)} ر.س
                    </td>
                    <td className="px-4 py-3">{formatDate(item.closed_at)}</td>
                    <td className="px-4 py-3">{item.closed_by?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      {formatDate(item.reopened_at)}
                    </td>
                    <td className="max-w-60 px-4 py-3">
                      <span>{item.reopened_by?.name ?? "—"}</span>
                      {item.reopen_reason && (
                        <p className="mt-1 text-xs text-slate-500">
                          {item.reopen_reason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isOwner &&
                        canManageSettings &&
                        item.status === "closed" &&
                        item.year === latestClosedYear && (
                          <button
                            type="button"
                            onClick={() => {
                              setReopenTarget(item);
                              setReason("");
                              setLocalError("");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <RotateCcw size={15} />
                            إعادة فتح
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data?.closings.length && (
              <p className="p-12 text-center text-slate-500">
                لا يوجد سجل إقفالات حتى الآن.
              </p>
            )}
          </div>
        </section>
      )}

      {previewOpen && (
        <FiscalPreviewModal
          year={year}
          loading={previewQuery.isLoading}
          error={previewQuery.isError ? previewQuery.error.message : ""}
          actionError={localError}
          preview={previewQuery.data?.data}
          confirming={confirmClose}
          pending={close.isPending}
          onConfirmRequest={() => {
            setLocalError("");
            setConfirmClose(true);
          }}
          onCancelConfirm={() => setConfirmClose(false)}
          onClose={() => {
            setPreviewOpen(false);
            setConfirmClose(false);
          }}
          onCloseYear={() =>
            year !== null &&
            close.mutate(year, {
              onSuccess: () => {
                setPreviewOpen(false);
                setConfirmClose(false);
              },
              onError: (error) => setLocalError(error.message),
            })
          }
        />
      )}
      {reopenTarget && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setReopenTarget(null)
          }
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reopen-fiscal-title"
            dir="rtl"
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 id="reopen-fiscal-title" className="text-lg font-extrabold">
                  إعادة فتح السنة {reopenTarget.year}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  سيتم إلغاء قيود الإقفال وفتح السنة للتسجيل مجددًا.
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setReopenTarget(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </header>
            <div className="space-y-4 p-6">
              <label className="block text-sm font-semibold text-slate-700">
                سبب إعادة الفتح
                <textarea
                  required
                  maxLength={255}
                  rows={3}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="اكتب سبب إعادة فتح السنة"
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              {localError && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {localError}
                </p>
              )}
              <div className="flex justify-start gap-2">
                <button
                  type="button"
                  onClick={() => setReopenTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700"
                >
                  رجوع
                </button>
                <button
                  type="button"
                  disabled={!reason.trim() || reopen.isPending}
                  onClick={() =>
                    reopen.mutate(
                      {
                        id: reopenTarget.id,
                        payload: { reason: reason.trim() },
                      },
                      {
                        onSuccess: () => setReopenTarget(null),
                        onError: (error) => setLocalError(error.message),
                      },
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 font-bold text-white disabled:opacity-50"
                >
                  {reopen.isPending && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  تأكيد إعادة الفتح
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function FiscalPreviewModal({
  year,
  preview,
  loading,
  error,
  actionError,
  confirming,
  pending,
  onConfirmRequest,
  onCancelConfirm,
  onClose,
  onCloseYear,
}: {
  year: number | null;
  preview:
    | {
        year: number;
        from: string;
        to: string;
        branches: Array<{
          branch_id: number;
          code: string | null;
          name: string;
          revenue: number;
          expenses: number;
          net_profit: number;
        }>;
        revenue: number;
        expenses: number;
        net_profit: number;
        retained_earnings_account: { id: number; code: string; name: string };
      }
    | undefined;
  loading: boolean;
  error: string;
  actionError: string;
  confirming: boolean;
  pending: boolean;
  onConfirmRequest: () => void;
  onCancelConfirm: () => void;
  onClose: () => void;
  onCloseYear: () => void;
}) {
  const closeDisabled = !preview || loading || !!error || pending;
  const incomeUrl = preview
    ? `/journal/statements?tab=income-statement&from=${preview.from}&to=${preview.to}`
    : "#";
  const balanceUrl = preview
    ? `/journal/statements?tab=balance-sheet&as_of=${preview.to}`
    : "#";
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(event) =>
        event.target === event.currentTarget && !pending && onClose()
      }
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="fiscal-preview-title"
        dir="rtl"
        className="my-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 id="fiscal-preview-title" className="text-xl font-extrabold">
              معاينة إقفال السنة المالية {year}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              راجع أرقام الفروع قبل إنشاء قيود الإقفال
            </p>
          </div>
          <button
            type="button"
            disabled={pending}
            aria-label="إغلاق"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>
        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
          {loading && (
            <div role="status" className="flex justify-center p-12">
              <Loader2 className="animate-spin text-indigo-600" />
            </div>
          )}
          {actionError && (
            <div role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              تعذر إقفال السنة: {actionError}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700"
            >
              تعذرت معاينة السنة: {error}
            </div>
          )}
          {preview && !error && (
            <>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[600px] text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3">الفرع</th>
                      <th className="px-4 py-3">الإيرادات</th>
                      <th className="px-4 py-3">المصروفات</th>
                      <th className="px-4 py-3">صافي الربح</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.branches.map((branch) => (
                      <tr
                        key={branch.branch_id}
                        className="border-t border-slate-100"
                      >
                        <td className="px-4 py-3 font-semibold">
                          {branch.name}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {money(branch.revenue)}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {money(branch.expenses)}
                        </td>
                        <td
                          className={`px-4 py-3 font-semibold tabular-nums ${branch.net_profit < 0 ? "text-rose-700" : "text-slate-900"}`}
                        >
                          {money(branch.net_profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-200 bg-indigo-50/60 font-bold">
                    <tr>
                      <td className="px-4 py-3">الإجمالي</td>
                      <td className="px-4 py-3">{money(preview.revenue)}</td>
                      <td className="px-4 py-3">{money(preview.expenses)}</td>
                      <td className="px-4 py-3">{money(preview.net_profit)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="rounded-2xl bg-indigo-50 p-4 text-sm leading-7 text-indigo-950">
                صافي {preview.net_profit < 0 ? "خسارة" : "ربح"} السنة{" "}
                <b>{money(preview.net_profit)} ر.س</b> هيتنقل لحساب{" "}
                <b>
                  {preview.retained_earnings_account.code} —{" "}
                  {preview.retained_earnings_account.name}
                </b>
                .
                <p className="mt-1">
                  بعد الإقفال مش هينفع تسجل أو تعدل أي عملية بتاريخ في{" "}
                  {preview.year}.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <Link
                  to={incomeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-700 underline"
                >
                  قائمة الدخل {preview.year}
                </Link>
                <Link
                  to={balanceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-700 underline"
                >
                  المركز المالي في 31-12-{preview.year}
                </Link>
              </div>
            </>
          )}
          {confirming && preview && !error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
              تأكيد نهائي: سيتم إقفال جميع الفروع للسنة {preview.year}.
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={onCancelConfirm}
                  className="rounded-lg border border-amber-200 bg-white px-3 py-2"
                >
                  رجوع للمعاينة
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={onCloseYear}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-3 py-2 text-white disabled:opacity-50"
                >
                  {pending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Check size={15} />
                  )}
                  تأكيد إقفال السنة
                </button>
              </div>
            </div>
          )}
        </div>
        <footer className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-semibold text-slate-700 disabled:opacity-50"
          >
            إغلاق
          </button>
          <button
            type="button"
            disabled={closeDisabled}
            onClick={onConfirmRequest}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            إقفال السنة
          </button>
        </footer>
      </section>
    </div>
  );
}
