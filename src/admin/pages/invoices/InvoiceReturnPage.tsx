import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronLeft, AlertCircle } from "lucide-react";
import { useInvoiceReturnContext } from "@/admin/hooks/useInvoices";
import {
  useInvoiceReturnForm,
  useReturnCalculations,
} from "./hooks/useInvoiceReturn";
import {
  ReturnLinesTable,
  ReturnSummary,
  ReturnReasonForm,
} from "./components/return";

// ─── Constants ────────────────────────────────────────────────────────────────

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

// ─── Skeleton ────────────────────────────────────────────────────────────────

function PageSkeleton() {
  return (
    <div className="p-5 w-full" dir="rtl">
      <div className="h-4 w-56 rounded-full bg-slate-100 animate-pulse mb-5" />
      <div className="h-8 w-72 rounded-full bg-slate-100 animate-pulse mb-2" />
      <div className="h-4 w-96 rounded-full bg-slate-100 animate-pulse mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div
          className="lg:col-span-2 rounded-2xl bg-white h-80 animate-pulse"
          style={{ boxShadow: SHADOW }}
        />
        <div
          className="rounded-2xl bg-white h-80 animate-pulse"
          style={{ boxShadow: SHADOW }}
        />
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function InvoiceReturnPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useInvoiceReturnContext(id);

  const ctx = data?.data;
  const invoice = ctx?.invoice;
  const lines = ctx?.lines ?? [];

  // ── Form state ──────────────────────────────────────────────────────────
  const {
    reason,
    note,
    refundMethod,
    setReason,
    setNote,
    setRefundMethod,
    getLineState,
    setSelected,
    setQty,
    setLineRefundMethod,
    lineStates,
  } = useInvoiceReturnForm(lines);

  // ── Computed totals ──────────────────────────────────────────────────────
  const {
    creditTaxable,
    creditVat,
    creditTotal,
    insuranceShare,
    insuranceCredit,
    customerCredit,
    afterBalance,
    needsApproval,
    hasSelection,
    paidByCustomer,
    alreadyRefunded,
    requiresApproval,
  } = useReturnCalculations(lines, lineStates, getLineState, invoice, ctx);

  const canSubmit = hasSelection && reason !== "";

  const handleSubmit = () => {
    // TODO: wire to POST /invoices/:id/return mutation
    navigate(`/admin/invoices/${id}`);
  };

  if (isLoading) return <PageSkeleton />;

  if (isError || !invoice || !ctx) {
    return (
      <div className="flex h-64 items-center justify-center" dir="rtl">
        <div className="text-center">
          <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-400 mb-3">تعذّر تحميل بيانات الإرجاع.</p>
          <Link to="/admin/invoices" className="text-indigo-500 text-sm hover:underline">
            العودة للفواتير
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* ── Breadcrumb ── */}
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-5">
        <Link to="/admin/invoices" className="hover:text-indigo-500 transition">
          الفواتير
        </Link>
        <ChevronLeft className="h-3 w-3" />
        <Link
          to={`/admin/invoices/${id}`}
          className="hover:text-indigo-500 transition font-mono"
        >
          {invoice.number}
        </Link>
        <ChevronLeft className="h-3 w-3" />
        <span className="font-semibold text-slate-600">إرجاع</span>
      </div>

      {/* ── Title ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-800">
          إرجاع من الفاتورة {invoice.number}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          يصدر إشعار دائن مرتبط بالفاتورة الأصلية وتُوزَّع الخصوم بالنسب، والمخزون يعود للفرع.
        </p>
      </div>

      {/* ── Body ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* ── Lines card (right / main) ── */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <ReturnLinesTable
            lines={lines}
            currency={invoice.currency}
            getLineState={getLineState}
            setSelected={setSelected}
            setQty={setQty}
            setLineRefundMethod={setLineRefundMethod}
          />

          <ReturnReasonForm
            reason={reason}
            note={note}
            setReason={setReason}
            setNote={setNote}
          />
        </div>

        {/* ── Summary sidebar (left) ── */}
        <div className="flex flex-col gap-4">
          <ReturnSummary
            currency={invoice.currency}
            creditTaxable={creditTaxable}
            creditVat={creditVat}
            creditTotal={creditTotal}
            insuranceShare={insuranceShare}
            insuranceCredit={insuranceCredit}
            customerCredit={customerCredit}
            afterBalance={afterBalance}
            needsApproval={needsApproval}
            hasSelection={hasSelection}
            canSubmit={canSubmit}
            paidByCustomer={paidByCustomer}
            alreadyRefunded={alreadyRefunded}
            requiresApproval={requiresApproval}
            refundMethod={refundMethod}
            setRefundMethod={setRefundMethod}
            reason={reason}
            orderNumber={invoice.order as number | undefined}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
