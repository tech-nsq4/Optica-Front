import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileCheck2,
  Loader2,
  LockKeyhole,
  X,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  useCancelVatReturn,
  useCloseVatReturn,
  usePayVatReturn,
  useVatReturnPreview,
  useVatReturns,
} from "@/admin/hooks/useVatReturns";
import type { VatReturn } from "@/admin/services/vatReturns.service";
import { useAppStore } from "@/shared/store/useAppStore";
import { todayBusinessDateKey } from "@/shared/utils/date";

const money = (value: number) =>
  (Number(value || 0) / 100).toLocaleString("ar-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const moneyLabel = (value: number) => `${money(value)} ر.س`;
const previousMonthEnd = () => {
  const [year, month] = todayBusinessDateKey()
    .slice(0, 7)
    .split("-")
    .map(Number);
  return new Date(Date.UTC(year, month - 1, 0)).toISOString().slice(0, 10);
};
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

function Modal({
  title,
  onClose,
  children,
  narrow = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4"
      onMouseDown={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        dir="rtl"
        className={`max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ${narrow ? "max-w-md" : "max-w-3xl"}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function BranchTaxTable({ branches }: { branches: VatReturn["branches"] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-100">
      <table className="w-full min-w-[540px] text-right text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-3">الفرع</th>
            <th className="px-3 py-3">ضريبة المخرجات</th>
            <th className="px-3 py-3">ضريبة المدخلات</th>
            <th className="px-3 py-3">الصافي</th>
          </tr>
        </thead>
        <tbody>
          {branches.map((branch) => (
            <tr key={branch.branch_id} className="border-t border-slate-100">
              <td className="px-3 py-3 font-semibold">{branch.name}</td>
              <td className="px-3 py-3">{moneyLabel(branch.output_vat)}</td>
              <td className="px-3 py-3">{moneyLabel(branch.input_vat)}</td>
              <td
                className={`px-3 py-3 font-bold ${branch.net_vat < 0 ? "text-emerald-700" : "text-slate-900"}`}
              >
                {moneyLabel(branch.net_vat)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-slate-200 bg-indigo-50 font-extrabold">
          <tr>
            <td className="px-3 py-3">الإجمالي</td>
            <td className="px-3 py-3">
              {moneyLabel(
                branches.reduce((sum, item) => sum + item.output_vat, 0),
              )}
            </td>
            <td className="px-3 py-3">
              {moneyLabel(
                branches.reduce((sum, item) => sum + item.input_vat, 0),
              )}
            </td>
            <td className="px-3 py-3">
              {moneyLabel(
                branches.reduce((sum, item) => sum + item.net_vat, 0),
              )}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function PayDialog({
  vatReturn,
  onClose,
}: {
  vatReturn: VatReturn;
  onClose: () => void;
}) {
  const pay = usePayVatReturn();
  const [account, setAccount] = useState<"cash" | "bank">("bank");
  const [paidAt, setPaidAt] = useState(vatReturn.period_to);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!paidAt || paidAt < vatReturn.period_to)
      return setError("تاريخ السداد لازم يكون في يوم نهاية الفترة أو بعده.");
    pay.mutate(
      {
        id: vatReturn.id,
        payload: {
          account,
          paid_at: paidAt,
          ...(reference.trim() ? { reference: reference.trim() } : {}),
        },
      },
      { onSuccess: onClose, onError: (cause) => setError(cause.message) },
    );
  };
  return (
    <Modal title="تسجيل سداد الضريبة" onClose={onClose} narrow>
      <form onSubmit={submit} className="space-y-4">
        <div className="rounded-xl bg-indigo-50 p-3 text-sm">
          المبلغ كاملًا: <strong>{moneyLabel(vatReturn.net_vat)}</strong>
        </div>
        <label className="block text-sm font-semibold">
          الدفع من
          <select
            value={account}
            onChange={(event) =>
              setAccount(event.target.value as "cash" | "bank")
            }
            className={inputClass}
          >
            <option value="cash">الصندوق</option>
            <option value="bank">البنك</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          تاريخ السداد
          <input
            required
            type="date"
            min={vatReturn.period_to}
            value={paidAt}
            onChange={(event) => setPaidAt(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          المرجع (اختياري)
          <input
            maxLength={120}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            className={inputClass}
          />
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2"
          >
            رجوع
          </button>
          <button
            type="submit"
            disabled={pay.isPending}
            className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-50"
          >
            {pay.isPending ? "جارٍ التسجيل..." : "تأكيد السداد"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CancelDialog({
  vatReturn,
  onClose,
}: {
  vatReturn: VatReturn;
  onClose: () => void;
}) {
  const cancel = useCancelVatReturn();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  return (
    <Modal title="إلغاء إقفال الضريبة" onClose={onClose} narrow>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          cancel.mutate(
            { id: vatReturn.id, reason: reason.trim() },
            { onSuccess: onClose, onError: (cause) => setError(cause.message) },
          );
        }}
        className="space-y-4"
      >
        <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
          هيتم إلغاء الإقفال
          {vatReturn.status === "paid"
            ? " وسداده، وحذف أثر السداد من الخزينة"
            : ""}
          . تقدر تقفل الفترة مرة تانية بعد الإلغاء.
        </p>
        <label className="block text-sm font-semibold">
          سبب الإلغاء
          <textarea
            required
            maxLength={255}
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={inputClass}
          />
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2"
          >
            رجوع
          </button>
          <button
            type="submit"
            disabled={!reason.trim() || cancel.isPending}
            className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white disabled:opacity-50"
          >
            {cancel.isPending ? "جارٍ الإلغاء..." : "تأكيد الإلغاء"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function VatReturnsPage() {
  const canPayPermission = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const canView = canPayPermission && canViewProfit;
  const canManagePermission = useHasPermission("settings.manage");
  const isOwner = useAppStore(
    (state) => state.adminUser?.role?.is_owner === true,
  );
  const branchSession = useAppStore((state) => state.branchSession);
  const allBranches =
    isOwner ||
    !!branchSession?.all_branches ||
    !!branchSession?.is_system_admin;
  const canManage = canView && canManagePermission && allBranches;
  const returnsQuery = useVatReturns(canView);
  const [periodTo, setPeriodTo] = useState(previousMonthEnd());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [payTarget, setPayTarget] = useState<VatReturn | null>(null);
  const [cancelTarget, setCancelTarget] = useState<VatReturn | null>(null);
  const [error, setError] = useState("");
  const previewQuery = useVatReturnPreview(periodTo, previewOpen && canView);
  const closeReturn = useCloseVatReturn();
  const data = returnsQuery.data?.data;
  const returns = data?.returns ?? [];
  const latestActive = returns.find((item) => item.status !== "cancelled");
  const preview = previewQuery.data?.data;
  const closeDateValid = !!periodTo && periodTo < todayBusinessDateKey();
  const formatDate = (date: string | null | undefined) => date || "—";

  if (!canView)
    return (
      <main dir="rtl" className="p-8">
        <div
          role="alert"
          className="mx-auto max-w-3xl rounded-2xl bg-rose-50 p-5 font-semibold text-rose-800"
        >
          عرض إقرارات الضريبة يتطلب صلاحيتي المشتريات المالية وتقارير الأرباح.
        </div>
      </main>
    );

  return (
    <main dir="rtl" className="space-y-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-7 text-white shadow-sm">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
            <FileCheck2 size={28} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">
              إقفال ضريبة القيمة المضافة
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              معاينة الإقرار وإقفاله وتسجيل السداد
            </p>
          </div>
        </div>
        <Link
          to="/journal"
          className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 font-bold hover:bg-white/20"
        >
          <ArrowRight size={18} /> قيود اليومية
        </Link>
      </header>
      {!allBranches && canManagePermission && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          الإقفال والسداد والإلغاء يتطلب الوصول إلى كل الفروع.
        </p>
      )}
      {data?.closed_through && (
        <p className="flex items-center gap-2 rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-900">
          <LockKeyhole size={17} /> الضريبة مقفولة حتى {data.closed_through} ·
          الفترة التالية تبدأ {data.next_period_from ?? "—"}
        </p>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-extrabold">معاينة إقفال جديد</h2>
            <p className="mt-1 text-sm text-slate-500">
              {data?.next_period_from
                ? `من ${data.next_period_from} إلى التاريخ المحدد`
                : "اختار آخر يوم في الفترة المراد إقفالها."}
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold">
              نهاية الفترة
              <input
                type="date"
                required
                max={todayBusinessDateKey()}
                value={periodTo}
                onChange={(event) => {
                  setPeriodTo(event.target.value);
                  setPreviewOpen(false);
                  setError("");
                }}
                className="mr-2 rounded-xl border border-slate-200 px-3 py-2.5"
              />
            </label>
            <button
              type="button"
              disabled={!periodTo || !closeDateValid}
              onClick={() => {
                setError("");
                setPreviewOpen(true);
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white disabled:opacity-50"
            >
              معاينة الفترة
            </button>
          </div>
        </div>
        {!closeDateValid && (
          <p className="mt-3 text-sm text-amber-800">
            اختار تاريخًا سابقًا؛ لا يمكن إقفال فترة لم تنتهِ بعد.
          </p>
        )}
        {returnsQuery.isError && (
          <p role="alert" className="mt-3 text-sm text-rose-700">
            تعذر تحميل سجل الإقرارات: {returnsQuery.error.message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="font-extrabold">سجل الإقرارات الضريبية</h2>
          <p className="mt-1 text-sm text-slate-500">
            الإقرارات الملغاة تظل ظاهرة للمراجعة.
          </p>
        </div>
        {returnsQuery.isLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : returns.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-right text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {[
                    "الفترة",
                    "المخرجات",
                    "المدخلات",
                    "الصافي",
                    "الحالة",
                    "تاريخ السداد",
                    "الإجراء",
                  ].map((head) => (
                    <th key={head} className="px-3 py-3">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {returns.map((item) => {
                  const isLatest = latestActive?.id === item.id;
                  return (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-3 py-3 font-bold">
                        {item.period_from} — {item.period_to}
                      </td>
                      <td className="px-3 py-3">
                        {moneyLabel(item.output_vat)}
                      </td>
                      <td className="px-3 py-3">
                        {moneyLabel(item.input_vat)}
                      </td>
                      <td
                        className={`px-3 py-3 font-bold ${item.net_vat < 0 ? "text-emerald-700" : ""}`}
                      >
                        {moneyLabel(item.net_vat)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.status === "paid" ? "bg-emerald-50 text-emerald-700" : item.status === "closed" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-600"}`}
                        >
                          {item.status === "paid"
                            ? "مدفوع"
                            : item.status === "closed"
                              ? "مقفول"
                              : "ملغي"}
                        </span>
                        {item.net_vat <= 0 && item.status !== "cancelled" && (
                          <small className="mt-1 block text-slate-500">
                            لا يوجد مبلغ مستحق
                          </small>
                        )}
                      </td>
                      <td className="px-3 py-3">{formatDate(item.paid_at)}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {item.status === "closed" &&
                            item.net_vat > 0 &&
                            canManage && (
                              <button
                                type="button"
                                onClick={() => setPayTarget(item)}
                                className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700"
                              >
                                تسجيل السداد
                              </button>
                            )}
                          {isLatest &&
                            item.status !== "cancelled" &&
                            canManage && (
                              <button
                                type="button"
                                onClick={() => setCancelTarget(item)}
                                className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700"
                              >
                                إلغاء
                              </button>
                            )}
                          {!canManage && (
                            <span className="text-xs text-slate-400">
                              عرض فقط
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-12 text-center text-slate-500">
            لا توجد إقرارات ضريبية مقفولة حتى الآن.
          </p>
        )}
      </section>
      {previewOpen && (
        <Modal
          title={
            preview
              ? `إقفال الضريبة من ${preview.period_from} إلى ${preview.period_to}`
              : "معاينة إقفال الضريبة"
          }
          onClose={() => {
            setPreviewOpen(false);
            setConfirmClose(false);
          }}
        >
          {previewQuery.isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="animate-spin text-indigo-600" />
            </div>
          ) : previewQuery.isError ? (
            <div className="space-y-4">
              <p
                role="alert"
                className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
              >
                تعذر تحميل المعاينة: {previewQuery.error.message}
              </p>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl border px-4 py-2"
              >
                إغلاق
              </button>
            </div>
          ) : (
            preview && (
              <div className="space-y-4">
                <BranchTaxTable branches={preview.branches} />
                <div
                  className={`rounded-xl p-4 text-center font-bold ${preview.net_vat > 0 ? "bg-indigo-50 text-indigo-900" : "bg-emerald-50 text-emerald-800"}`}
                >
                  {preview.net_vat > 0
                    ? "صافي المستحق للهيئة"
                    : "رصيد دائن للضريبة"}
                  : {moneyLabel(Math.abs(preview.net_vat))}
                </div>
                {preview.output_vat === 0 && preview.input_vat === 0 && (
                  <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-600">
                    لا يوجد رصيد ضريبي لإقفاله.
                  </p>
                )}
                {!canManage && (
                  <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                    المعاينة متاحة، لكن تنفيذ الإقفال يتطلب settings.manage
                    والوصول لكل الفروع.
                  </p>
                )}
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
                  >
                    {error}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold"
                  >
                    إغلاق
                  </button>
                  <button
                    type="button"
                    disabled={
                      !canManage ||
                      closeReturn.isPending ||
                      preview.output_vat === 0 && preview.input_vat === 0
                    }
                    onClick={() => setConfirmClose(true)}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-50"
                  >
                    إقفال الفترة
                  </button>
                </div>
              </div>
            )
          )}
        </Modal>
      )}
      {confirmClose && preview && (
        <Modal
          title="تأكيد إقفال الإقرار"
          onClose={() => setConfirmClose(false)}
          narrow
        >
          <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-950">
            هيتم إقفال الضريبة من {preview.period_from} إلى {preview.period_to}{" "}
            ونقل صافي الضريبة لكل فرع إلى حساب الضريبة المستحقة. متأكد؟
          </p>
          {error && (
            <p role="alert" className="mt-3 text-sm text-rose-700">
              {error}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmClose(false)}
              className="rounded-xl border border-slate-200 px-4 py-2"
            >
              رجوع
            </button>
            <button
              type="button"
              disabled={closeReturn.isPending}
              onClick={() => {
                setError("");
                closeReturn.mutate(preview.period_to, {
                  onSuccess: () => {
                    setConfirmClose(false);
                    setPreviewOpen(false);
                  },
                  onError: (cause) => setError(cause.message),
                });
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-50"
            >
              {closeReturn.isPending ? "جارٍ الإقفال..." : "تأكيد الإقفال"}
            </button>
          </div>
        </Modal>
      )}
      {payTarget && (
        <PayDialog vatReturn={payTarget} onClose={() => setPayTarget(null)} />
      )}
      {cancelTarget && (
        <CancelDialog
          vatReturn={cancelTarget}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </main>
  );
}
