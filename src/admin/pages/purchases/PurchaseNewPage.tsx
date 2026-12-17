import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useSuppliers } from "@/admin/hooks/useSuppliers";
import { useProducts } from "@/admin/hooks/useInventory";
import { useBranchContext } from "@/admin/hooks/useBranchContext";
import { useCreatePurchase } from "@/admin/hooks/usePurchases";
import { ApiError } from "@/shared/services/api";
import { PurchaseForm } from "./components/form/PurchaseForm";
import type { CreatePurchasePayload } from "@/admin/services/purchases.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchaseNewPage() {
  const navigate = useNavigate();
  const branchId = useBranchContext();
  const createMut = useCreatePurchase();
  const canManage = useHasPermission("purchases.manage");

  const { data: suppliersData } = useSuppliers();
  const { data: productsData } = useProducts();

  const suppliers = suppliersData?.data.suppliers ?? [];
  const products = productsData?.data.products ?? [];

  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  if (!canManage) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لإنشاء فواتير شراء</p>
        <Link to="/admin/purchases" className="text-indigo-500 text-sm hover:underline">
          العودة للمشتريات
        </Link>
      </div>
    );
  }

  const handleSubmit = (payload: CreatePurchasePayload) => {
    setError("");
    setValidationErrors({});

    createMut.mutate(payload, {
      onSuccess: (response) => {
        navigate(`/admin/purchases/${response.data.purchase.id}`);
      },
      onError: (err: unknown) => {
        if (err instanceof ApiError && "errors" in err) {
          const errs = (err as ApiError & { errors: Record<string, string[]> }).errors;
          const flat: Record<string, string> = {};
          Object.entries(errs).forEach(([k, v]) => {
            flat[k] = Array.isArray(v) ? v[0] : String(v);
          });
          setValidationErrors(flat);
        }
        setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء الفاتورة");
      },
    });
  };

  if (!branchId) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-sm text-slate-500">الرجاء اختيار فرع أولاً</p>
        <Link to="/admin/purchases" className="text-indigo-500 text-sm hover:underline">
          العودة للمشتريات
        </Link>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <div
        className="rounded-2xl bg-white px-6 py-5 mb-5"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Link
            to="/admin/purchases"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">فاتورة شراء جديدة</h1>
        </div>
        <p className="text-sm text-slate-500 mr-11">
          أضف تفاصيل فاتورة الشراء من المورد
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      {/* Form */}
      <PurchaseForm
        suppliers={suppliers}
        products={products}
        branchId={branchId}
        isSubmitting={createMut.isPending}
        validationErrors={validationErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/admin/purchases")}
      />
    </div>
  );
}
