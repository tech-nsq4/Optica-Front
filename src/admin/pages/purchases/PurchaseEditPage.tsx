import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { usePurchase } from "@/admin/hooks/usePurchases";
import { PURCHASE_EDIT_ENABLED } from "./helpers/features";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchaseEditPage() {
  const { id } = useParams<{ id: string }>();
  const purchaseId = Number(id);

  const canManage = useHasPermission("purchases.manage");
  const { data: purchaseData, isLoading: purchaseLoading } = usePurchase(
    PURCHASE_EDIT_ENABLED ? purchaseId : undefined
  );

  const purchase = purchaseData?.data?.purchase;

  // التعديل غير مدعوم من الباك اند حالياً (لا يوجد PUT في التوثيق)
  if (!PURCHASE_EDIT_ENABLED) {
    return <Navigate to={`/admin/purchases/${purchaseId}`} replace />;
  }

  if (!canManage) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">
          ليس لديك صلاحية لتعديل فواتير الشراء
        </p>
        <Link
          to="/admin/purchases"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للمشتريات
        </Link>
      </div>
    );
  }

  if (purchaseLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!purchase) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">تعذّر تحميل بيانات الفاتورة</p>
        <Link
          to="/admin/purchases"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للمشتريات
        </Link>
      </div>
    );
  }

  if (purchase.status !== "draft") {
    return (
      <div
        className="flex flex-col items-center justify-center gap-4 py-20"
        dir="rtl"
      >
        <p className="text-sm text-slate-500">
          لا يمكن تعديل الفاتورة بعد الترحيل
        </p>
        <Link
          to={`/admin/purchases/${purchaseId}`}
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة لتفاصيل الفاتورة
        </Link>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      <div
        className="rounded-2xl bg-white px-6 py-5 mb-5"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Link
            to={`/admin/purchases/${purchaseId}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">
            تعديل فاتورة شراء · {purchase.number}
          </h1>
        </div>
        <p className="text-sm text-slate-500 mr-11">
          تعديل بيانات فاتورة الشراء من {purchase.supplier?.name}
        </p>
      </div>

      {/* TODO: عند تأكيد PUT /purchases/{id} من الباك اند، اربط PurchaseForm مع initialData */}
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
        نموذج التعديل غير مكتمل بعد.
      </div>
    </div>
  );
}

export default PurchaseEditPage;
