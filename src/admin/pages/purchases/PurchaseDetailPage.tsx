import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  usePurchase,
  useDeletePurchase,
  usePostPurchase,
} from "@/admin/hooks/usePurchases";
import {
  PurchaseDetailHeader,
  PurchaseInfoCard,
  PurchaseLinesTable,
  PurchasePaymentsCard,
  PurchaseTotalsCard,
  PaymentModal,
  PurchaseReturnsCard,
} from "./components/detail";
import { parseApiError } from "./helpers/errors";
import { PurchaseReturnModal } from "./components/detail/PurchaseReturnModal";

export function PurchaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const purchaseId = Number(id);

  const canView = useHasPermission("purchases.view");
  const canPay = useHasPermission("purchases.pay");

  const { data, isLoading, isError } = usePurchase(
    canView ? purchaseId : undefined
  );
  const deleteMut = useDeletePurchase();
  const postMut = usePostPurchase();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [actionError, setActionError] = useState("");

  const purchase = data?.data?.purchase;

  const handleDelete = () => {
    if (!purchase) return;
    if (!confirm(`هل تريد حذف فاتورة الشراء ${purchase.number}؟`)) return;

    setActionError("");
    setIsDeleting(true);
    deleteMut.mutate(purchase.id, {
      onSuccess: () => navigate("/purchases"),
      onError: (err: unknown) =>
        setActionError(parseApiError(err, "تعذّر حذف الفاتورة").message),
      onSettled: () => setIsDeleting(false),
    });
  };

  const handlePost = () => {
    if (!purchase) return;
    if (
      !confirm(
        `هل تريد ترحيل فاتورة الشراء ${purchase.number} للمخزون؟\nهذه العملية لا يمكن التراجع عنها.`
      )
    )
      return;

    setActionError("");
    setIsPosting(true);
    postMut.mutate(purchase.id, {
      onError: (err: unknown) =>
        setActionError(parseApiError(err, "تعذّر ترحيل الفاتورة").message),
      onSettled: () => setIsPosting(false),
    });
  };

  if (!canView) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض المشتريات</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (isError || !purchase) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="text-sm text-slate-500">تعذّر تحميل فاتورة الشراء</p>
        <Link
          to="/purchases"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للمشتريات
        </Link>
      </div>
    );
  }

  const statusAllowsPayment =
    purchase.status !== "draft" &&
    purchase.status !== "paid" &&
    purchase.status !== "void";
  const canAddPayment = statusAllowsPayment && canPay;

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <PurchaseDetailHeader
        purchase={purchase}
        isDeleting={isDeleting}
        isPosting={isPosting}
        onDelete={handleDelete}
        onPost={handlePost}
        onAddPayment={() => setShowPaymentModal(true)}
        onReturn={() => setShowReturnModal(true)}
      />

      {/* Action error */}
      {actionError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {actionError}
        </div>
      )}

      <PurchaseReturnsCard purchase={purchase} />

      {/* Body grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-5 lg:col-span-1">
          <PurchaseTotalsCard purchase={purchase} />
          <PurchaseInfoCard purchase={purchase} />
          <PurchasePaymentsCard
            payments={purchase.payments ?? []}
            onAddPayment={() => setShowPaymentModal(true)}
            canAddPayment={canAddPayment}
          />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <PurchaseLinesTable lines={purchase.lines ?? []} />
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && canAddPayment && (
        <PaymentModal
          purchaseId={purchase.id}
          balanceDue={purchase.balance_due}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
      {showReturnModal && (
        <PurchaseReturnModal
          purchase={purchase}
          onClose={() => setShowReturnModal(false)}
          onSuccess={() => setShowReturnModal(false)}
        />
      )}
    </div>
  );
}
