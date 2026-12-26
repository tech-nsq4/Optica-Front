import { ArrowLeft, Edit, Trash2, CheckCircle, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { StatusBadge } from "../StatusBadge";
import type { PurchaseInvoice } from "@/admin/services/purchases.service";
import {
  PURCHASE_DELETE_ENABLED,
  PURCHASE_EDIT_ENABLED,
} from "../../helpers/features";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchaseDetailHeader({
  purchase,
  isDeleting,
  isPosting,
  onDelete,
  onPost,
  onAddPayment,
  onReturn,
}: {
  purchase: PurchaseInvoice;
  isDeleting: boolean;
  isPosting: boolean;
  onDelete: () => void;
  onPost: () => void;
  onAddPayment: () => void;
  onReturn: () => void;
}) {
  const canManage = useHasPermission("purchases.manage");
  const canPay = useHasPermission("purchases.pay");

  // التعديل والحذف مخفيان: غير موثّقين في الباك اند (راجع helpers/features.ts)
  const canEdit =
    PURCHASE_EDIT_ENABLED && purchase.status === "draft" && canManage;
  const canDelete =
    PURCHASE_DELETE_ENABLED && purchase.status === "draft" && canManage;
  const canPost = purchase.status === "draft" && canManage;
  const canAddPayment =
    purchase.status !== "draft" &&
    purchase.status !== "paid" &&
    purchase.status !== "void" &&
    canPay;
  const canReturn = canManage && purchase.posted_at != null && purchase.status !== "void" &&
    (purchase.lines ?? []).some((line) => (line.returnable_qty ?? line.qty - (line.returned_qty ?? 0)) > 0);

  return (
    <div
      className="rounded-2xl bg-white px-6 py-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link
              to="/purchases"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition"
            >
              <ArrowLeft className="h-4 w-4 text-slate-600" />
            </Link>
            <h1 className="text-2xl font-bold text-slate-800">
              {purchase.number}
            </h1>
            <StatusBadge status={purchase.status} />
          </div>
          <p className="text-sm text-slate-500 mr-11">
            مورد: {purchase.supplier?.name ?? "—"}
            {purchase.supplier_invoice_no &&
              ` · فاتورة المورد: ${purchase.supplier_invoice_no}`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {canReturn && (
            <button type="button" onClick={onReturn} className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition">
              <RotateCcw className="h-4 w-4" /> مرتجع للمورد
            </button>
          )}
          {canAddPayment && (
            <button
              onClick={onAddPayment}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              <DollarSign className="h-4 w-4" />
              إضافة دفعة
            </button>
          )}

          {canPost && (
            <button
              onClick={onPost}
              disabled={isPosting}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPosting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  جاري الترحيل...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  ترحيل للمخزون
                </>
              )}
            </button>
          )}

          {canEdit && (
            <Link
              to={`/purchases/${purchase.id}/edit`}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
            >
              <Edit className="h-4 w-4" />
              تعديل
            </Link>
          )}

          {canDelete && (
            <button
              onClick={onDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDeleting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
                  جاري الحذف...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  حذف
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
