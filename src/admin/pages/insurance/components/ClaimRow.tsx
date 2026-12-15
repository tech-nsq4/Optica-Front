import { useState } from "react";
import { Send, Ban, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Claim } from "../types";
import { STATUS_CONFIG } from "../types";
import { formatAmount } from "../helpers";
import { useSubmitClaim, useRecordPayment, useWriteOff } from "@/admin/hooks/useInsuranceClaims";
import { RecordPaymentModal } from "./RecordPaymentModal";
import { WriteOffModal } from "./WriteOffModal";

interface ClaimRowProps {
  claim: Claim;
  claimApiId: number; // ID الحقيقي من API
}

function getErrorMessage(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message ?? e?.message ?? fallback;
}

export function ClaimRow({ claim: c, claimApiId }: ClaimRowProps) {
  const sc = STATUS_CONFIG[c.status];
  const submitClaim = useSubmitClaim();
  const recordPayment = useRecordPayment();
  const writeOff = useWriteOff();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showWriteOffModal, setShowWriteOffModal] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // المبلغ المستحق من الشركة: المعتمد لو موجود، وإلا مبلغ المطالبة
  const payableAmount = c.approvedAmount ?? c.amount;

  const canPay = c.status === "موافق عليها";
  const canWriteOff = c.status === "مرفوضة" || c.isPartial;

  function handleSubmit() {
    setActionError(null);
    submitClaim.mutate(claimApiId, {
      onError: (error: unknown) => {
        setActionError(getErrorMessage(error, "فشل إرسال المطالبة"));
      },
    });
  }

  function handleRecordPayment(payload: { amount: number; reference?: string; paid_at: string }) {
    setModalError(null);
    recordPayment.mutate(
      { claimId: claimApiId, payload },
      {
        onSuccess: () => setShowPaymentModal(false),
        onError: (error: unknown) => {
          setModalError(getErrorMessage(error, "فشل تسجيل السداد"));
        },
      }
    );
  }

  function handleWriteOff() {
    setActionError(null);
    writeOff.mutate(claimApiId, {
      onSuccess: () => setShowWriteOffModal(false),
      onError: (error: unknown) => {
        setActionError(getErrorMessage(error, "فشل تحويل المبلغ"));
      },
    });
  }

  return (
    <>
      <tr className="hover:bg-slate-50 transition">
        {/* المطالبة */}
        <td className="px-4 py-3">
          <span className="font-mono text-xs font-bold text-slate-700">{c.id}</span>
        </td>

        {/* العميل */}
        <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
          {c.customer}
        </td>

        {/* الشركة */}
        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{c.company}</td>

        {/* الفاتورة */}
        <td className="px-4 py-3">
          <span className="font-mono text-xs text-slate-500" dir="ltr">
            {c.invoice}
          </span>
        </td>

        {/* النوع */}
        <td className="px-4 py-3">
          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {c.type}
          </span>
        </td>

        {/* المبلغ */}
        <td className="px-4 py-3 whitespace-nowrap" dir="ltr">
          <span className="font-semibold text-slate-800">{formatAmount(c.amount)}</span>
          {c.isPartial && c.approvedAmount != null && (
            <p className="text-[10px] text-emerald-600 mt-0.5">
              المعتمد: {formatAmount(c.approvedAmount)}
            </p>
          )}
        </td>

        {/* الحالة */}
        <td className="px-4 py-3">
          <div>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1",
                sc.color
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", sc.dot)} />
              {c.status}
              {c.isPartial && " (جزئية)"}
            </span>
            {c.rejectionReason && (
              <p className="text-[10px] text-red-400 mt-0.5">{c.rejectionReason}</p>
            )}
            {c.reference && (
              <p className="text-[10px] text-slate-400 mt-0.5 font-mono" dir="ltr">
                {c.reference}
              </p>
            )}
          </div>
        </td>

        {/* آخر تحديث */}
        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
          {c.updatedAt}
        </td>

        {/* Action */}
        <td className="px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {c.status === "مسودة" && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitClaim.isPending}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitClaim.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Send className="h-3 w-3" />
                )}
                {submitClaim.isPending ? "جارٍ الإرسال..." : "إرسال"}
              </button>
            )}

            {canPay && (
              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setShowPaymentModal(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
              >
                <CheckCircle2 className="h-3 w-3" />
                تسجيل السداد
              </button>
            )}

            {canWriteOff && (
              <button
                type="button"
                onClick={() => setShowWriteOffModal(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                <Ban className="h-3 w-3" />
                تحويل على العميل
              </button>
            )}

            {c.status === "مُرسَلة" && (
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3 w-3" />
                بانتظار الرد
              </span>
            )}
          </div>

          {actionError && (
            <p className="mt-1 text-[10px] text-red-500">{actionError}</p>
          )}
        </td>
      </tr>

      {/* Modals */}
      {showPaymentModal && (
        <RecordPaymentModal
          claimNumber={c.id}
          claimAmount={payableAmount}
          error={modalError}
          onClose={() => setShowPaymentModal(false)}
          onSubmit={handleRecordPayment}
          isPending={recordPayment.isPending}
        />
      )}

      {showWriteOffModal && (
        <WriteOffModal
          claimId={claimApiId}
          claimNumber={c.id}
          claimAmount={c.amount}
          customerName={c.customer}
          onClose={() => setShowWriteOffModal(false)}
          onConfirm={handleWriteOff}
          isPending={writeOff.isPending}
        />
      )}
    </>
  );
}