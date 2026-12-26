import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import { useInsuranceReceivables } from "@/admin/hooks/useInsuranceReceivables";
import {
  useRecordPayment,
  useSubmitClaim,
  useWriteOff,
} from "@/admin/hooks/useInsuranceClaims";
import { useBranchContext } from "@/admin/hooks/useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";
import { formatAmount } from "@/admin/services/insurance";
import type {
  InsuranceReceivableBucket,
  InsuranceReceivableInvoice,
} from "@/admin/services/insurance.types";
import { RecordPaymentModal } from "./components/RecordPaymentModal";
import { WriteOffModal } from "./components/WriteOffModal";

const BUCKETS: Array<{
  key: InsuranceReceivableBucket;
  label: string;
  tone: string;
}> = [
  {
    key: "0_30",
    label: "0–30 يوم",
    tone: "border-sky-100 bg-sky-50 text-sky-800",
  },
  {
    key: "31_60",
    label: "31–60 يوم",
    tone: "border-indigo-100 bg-indigo-50 text-indigo-800",
  },
  {
    key: "61_90",
    label: "61–90 يوم",
    tone: "border-violet-100 bg-violet-50 text-violet-800",
  },
  {
    key: "91_120",
    label: "91–120 يوم",
    tone: "border-rose-100 bg-rose-50 text-rose-800",
  },
  {
    key: "over_120",
    label: "أكثر من 120 يوم",
    tone: "border-red-200 bg-red-50 text-red-800",
  },
];

const STATUS_LABELS: Record<string, string> = {
  draft: "مسودة",
  submitted: "مرسلة",
  approved: "موافق عليها",
  partially_approved: "موافق عليها جزئيًا",
  rejected: "مرفوضة",
  paid: "مدفوعة",
};

function errorMessage(error: unknown, fallback: string) {
  const value = error as {
    message?: string;
    errors?: Record<string, string[]>;
  } | null;
  return value?.errors
    ? (Object.values(value.errors).flat()[0] ?? value.message ?? fallback)
    : (value?.message ?? fallback);
}

function dateLabel(value: string) {
  const date = new Date(`${value}T00:00:00+03:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("ar-SA", {
        dateStyle: "medium",
        timeZone: "Asia/Riyadh",
      }).format(date);
}

export function InsuranceReceivablesPanel() {
  const branchSession = useAppStore((state) => state.branchSession);
  const contextBranchId = useBranchContext();
  const isAllBranchesUser =
    !!branchSession &&
    (branchSession.all_branches || branchSession.is_system_admin);
  const [insurerId, setInsurerId] = useState<number | undefined>();
  // undefined follows the navbar selection; null explicitly requests all branches.
  const [branchOverride, setBranchOverride] = useState<
    number | null | undefined
  >(undefined);
  const effectiveBranch =
    branchOverride === undefined ? contextBranchId : branchOverride;
  const { data, isLoading, isFetching, isError, error, refetch } =
    useInsuranceReceivables({ insurerId, branchId: branchOverride });
  const recordPayment = useRecordPayment();
  const writeOff = useWriteOff();
  const submitClaim = useSubmitClaim();
  const [paymentInvoice, setPaymentInvoice] =
    useState<InsuranceReceivableInvoice | null>(null);
  const [writeOffInvoice, setWriteOffInvoice] =
    useState<InsuranceReceivableInvoice | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});

  const report = data?.data;
  const buckets = report?.totals.buckets;
  const branchValue = effectiveBranch == null ? "all" : String(effectiveBranch);

  function handlePayment(payload: {
    amount: number;
    reference?: string;
    paid_at: string;
  }) {
    const claim = paymentInvoice?.claim;
    if (!claim) return;
    setPaymentError(null);
    recordPayment.mutate(
      { claimId: claim.id, payload },
      {
        onSuccess: () => setPaymentInvoice(null),
        onError: (failure) =>
          setPaymentError(errorMessage(failure, "تعذر تسجيل التحصيل.")),
      },
    );
  }

  function handleWriteOff(invoice: InsuranceReceivableInvoice) {
    const claim = invoice.claim;
    if (!claim) return;
    setRowErrors((current) => ({ ...current, [claim.id]: "" }));
    writeOff.mutate(claim.id, {
      onSuccess: () => setWriteOffInvoice(null),
      onError: (failure) =>
        setRowErrors((current) => ({
          ...current,
          [claim.id]: errorMessage(failure, "تعذر إعدام المبلغ على العميل."),
        })),
    });
  }

  function handleSubmitClaim(invoice: InsuranceReceivableInvoice) {
    const claim = invoice.claim;
    if (!claim) return;
    setRowErrors((current) => ({ ...current, [claim.id]: "" }));
    submitClaim.mutate(claim.id, {
      onError: (failure) =>
        setRowErrors((current) => ({
          ...current,
          [claim.id]: errorMessage(failure, "تعذر إرسال المطالبة."),
        })),
    });
  }

  return (
    <section className="space-y-5" dir="rtl">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            أعمار ديون التأمين
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            المبالغ المتبقية على شركات التأمين مرتبة حسب عمر الفاتورة.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {isAllBranchesUser && (
            <label className="grid gap-1 text-xs font-semibold text-slate-600">
              الفرع
              <select
                value={branchValue}
                onChange={(event) =>
                  setBranchOverride(
                    event.target.value === "all"
                      ? null
                      : Number(event.target.value),
                  )
                }
                className="min-w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-400"
              >
                <option value="all">كل الفروع</option>
                {(branchSession?.branches ?? []).map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />{" "}
            تحديث
          </button>
        </div>
      </div>

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          تعذر تحميل مستحقات التأمين:{" "}
          {errorMessage(error, "حدث خطأ غير متوقع.")}
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2
            className="h-8 w-8 animate-spin text-indigo-500"
            aria-label="جاري التحميل"
          />
        </div>
      ) : (
        report && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5">
                <p className="text-sm font-semibold text-indigo-700">
                  إجمالي المستحق
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {formatAmount(report.totals.amount)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {report.totals.invoices} فاتورة · حتى{" "}
                  {dateLabel(report.as_of)}
                </p>
              </div>
              {BUCKETS.map((bucket) => (
                <div
                  key={bucket.key}
                  className={`rounded-2xl border p-5 ${bucket.tone}`}
                >
                  <p className="text-sm font-semibold">{bucket.label}</p>
                  <p className="mt-2 text-xl font-bold">
                    {formatAmount(buckets?.[bucket.key] ?? 0)}
                  </p>
                </div>
              ))}
            </div>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">
                    ملخص شركات التأمين
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    اضغط على شركة لعرض فواتيرها فقط.
                  </p>
                </div>
                {insurerId != null && (
                  <button
                    type="button"
                    onClick={() => setInsurerId(undefined)}
                    className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                  >
                    عرض كل الشركات
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] text-right text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-3">الشركة</th>
                      <th className="px-4 py-3">الفواتير</th>
                      <th className="px-4 py-3">المستحق</th>
                      {BUCKETS.map((bucket) => (
                        <th key={bucket.key} className="px-4 py-3">
                          {bucket.label}
                        </th>
                      ))}
                      <th className="px-4 py-3">أقدم فاتورة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.insurers.map((insurer, index) => (
                      <tr
                        key={`${insurer.insurer_id ?? "unknown"}-${index}`}
                        className={`transition hover:bg-indigo-50/50 ${insurerId === insurer.insurer_id ? "bg-indigo-50" : ""}`}
                      >
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {insurer.insurer_id == null ? insurer.name : <button type="button" className="text-right hover:text-indigo-700 hover:underline" onClick={() => {
                            if (insurer.insurer_id !== null) setInsurerId(insurer.insurer_id);
                          }}>{insurer.name}</button>}
                        </td>
                        <td className="px-4 py-3">{insurer.invoices}</td>
                        <td className="px-4 py-3 font-bold">
                          {formatAmount(insurer.amount)}
                        </td>
                        {BUCKETS.map((bucket) => (
                          <td
                            key={bucket.key}
                            className={`px-4 py-3 ${bucket.key === "91_120" || bucket.key === "over_120" ? "text-rose-700" : "text-slate-600"}`}
                          >
                            {formatAmount(insurer.buckets[bucket.key])}
                          </td>
                        ))}
                        <td className="px-4 py-3">
                          {insurer.oldest_days == null
                            ? "—"
                            : `${insurer.oldest_days} يوم`}
                        </td>
                      </tr>
                    ))}
                    {report.insurers.length === 0 && (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-4 py-12 text-center text-slate-500"
                        >
                          لا توجد مستحقات تأمين حاليًا.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">
                    الفواتير المستحقة
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    الأقدم أولًا · {report.invoices.length} فاتورة
                  </p>
                </div>
                <Clock3 className="h-5 w-5 text-indigo-500" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1150px] text-right text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-3">الفاتورة / التاريخ</th>
                      <th className="px-4 py-3">الفرع</th>
                      <th className="px-4 py-3">العميل</th>
                      <th className="px-4 py-3">شركة التأمين</th>
                      <th className="px-4 py-3">المطالبة</th>
                      <th className="px-4 py-3">المتبقي</th>
                      <th className="px-4 py-3">العمر</th>
                      <th className="px-4 py-3">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.invoices.map((invoice) => {
                      const claim = invoice.claim;
                      const writeOffAmount =
                        claim?.status === "rejected"
                          ? invoice.amount
                          : Math.max(
                              invoice.amount - (claim?.approved_amount ?? 0),
                              0,
                            );
                      return (
                        <tr
                          key={invoice.invoice_id}
                          className="align-top hover:bg-slate-50/70"
                        >
                          <td className="px-4 py-3">
                            <span
                              className="font-mono font-semibold text-slate-800"
                              dir="ltr"
                            >
                              {invoice.invoice_number}
                            </span>
                            <span className="mt-1 block text-xs text-slate-500">
                              {dateLabel(invoice.issued_on)}
                            </span>
                          </td>
                          <td className="px-4 py-3">{invoice.branch.name}</td>
                          <td className="px-4 py-3">{invoice.customer.name}</td>
                          <td className="px-4 py-3">{invoice.insurer.name}</td>
                          <td className="px-4 py-3">
                            {claim ? (
                              <>
                                <span className="font-mono text-xs" dir="ltr">
                                  {claim.number}
                                </span>
                                <span className="mt-1 block text-xs text-slate-500">
                                  {STATUS_LABELS[claim.status] ?? claim.status}
                                </span>
                              </>
                            ) : (
                              <span className="text-slate-400">
                                بدون مطالبة
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {formatAmount(invoice.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${invoice.bucket === "91_120" || invoice.bucket === "over_120" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-700"}`}
                            >
                              {invoice.age_days} يوم
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex min-w-44 flex-wrap gap-2">
                              {claim?.status === "draft" && (
                                <button
                                  type="button"
                                  disabled={submitClaim.isPending}
                                  onClick={() => handleSubmitClaim(invoice)}
                                  className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                                >
                                  إرسال المطالبة
                                </button>
                              )}
                              {claim?.can_collect && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPaymentError(null);
                                    setPaymentInvoice(invoice);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> تحصيل
                                </button>
                              )}
                              {claim?.can_write_off && writeOffAmount > 0 && (
                                <button
                                  type="button"
                                  disabled={writeOff.isPending}
                                  onClick={() => {
                                    setRowErrors((current) => ({
                                      ...current,
                                      [claim.id]: "",
                                    }));
                                    setWriteOffInvoice(invoice);
                                  }}
                                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50"
                                >
                                  إعدام على العميل
                                </button>
                              )}
                              {claim && rowErrors[claim.id] && (
                                <p
                                  role="alert"
                                  className="basis-full text-xs text-rose-700"
                                >
                                  {rowErrors[claim.id]}
                                </p>
                              )}
                              {!claim ||
                              (!claim.can_collect &&
                                !claim.can_write_off &&
                                claim.status !== "draft") ? (
                                <span className="text-xs text-slate-400">
                                  لا يوجد إجراء متاح
                                </span>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {report.invoices.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-14 text-center">
                          <ShieldCheck className="mx-auto h-8 w-8 text-slate-300" />
                          <p className="mt-3 font-semibold text-slate-600">
                            لا توجد فواتير عليها مستحقات تأمين.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )
      )}

      {paymentInvoice?.claim && (
        <RecordPaymentModal
          claimNumber={paymentInvoice.claim.number}
          claimAmount={paymentInvoice.amount}
          error={paymentError}
          isPending={recordPayment.isPending}
          onClose={() => setPaymentInvoice(null)}
          onSubmit={handlePayment}
        />
      )}
      {writeOffInvoice?.claim && (
        <WriteOffModal
          claimId={writeOffInvoice.claim.id}
          claimNumber={writeOffInvoice.claim.number}
          claimAmount={
            writeOffInvoice.claim.status === "rejected"
              ? writeOffInvoice.amount
              : Math.max(
                  writeOffInvoice.amount -
                    (writeOffInvoice.claim.approved_amount ?? 0),
                  0,
                )
          }
          customerName={writeOffInvoice.customer.name}
          error={rowErrors[writeOffInvoice.claim.id]}
          isPending={writeOff.isPending}
          onClose={() => setWriteOffInvoice(null)}
          onConfirm={() => handleWriteOff(writeOffInvoice)}
        />
      )}
    </section>
  );
}
