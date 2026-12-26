import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Coins,
  Loader2,
  PackageSearch,
  RotateCcw,
  X,
} from "lucide-react";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { useAppStore } from "@/shared/store/useAppStore";
import {
  useCancelCostAssignment,
  useCostAssignments,
  useCreateCostAssignment,
  useUnknownCostProducts,
} from "@/admin/hooks/useProductCostAssignments";
import type {
  CostAssignment,
  UnknownCostProduct,
} from "@/admin/services/productCostAssignments.service";

const formatSar = (halalas: number) =>
  (halalas / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "حدث خطأ أثناء تنفيذ الطلب.";
const EMPTY_PRODUCTS: UnknownCostProduct[] = [];

function AssignmentDialog({
  product,
  onClose,
}: {
  product: UnknownCostProduct;
  onClose: () => void;
}) {
  const createAssignment = useCreateCostAssignment();
  const [cost, setCost] = useState(
    product.catalog_cost == null ? "" : String(product.catalog_cost / 100),
  );
  const [notes, setNotes] = useState("");
  const numericCost = Number(cost);
  const unitCostHalalas = Math.round(numericCost * 100);
  const validCost =
    Number.isFinite(numericCost) &&
    unitCostHalalas >= 1 &&
    unitCostHalalas <= 100_000_000;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validCost || createAssignment.isPending) return;
    createAssignment.mutate(
      {
        productId: product.product_id,
        unitCost: unitCostHalalas,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: onClose,
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-cost-title"
        className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
        dir="rtl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="assign-cost-title"
              className="text-xl font-bold text-slate-900"
            >
              تحديد تكلفة المخزون القديم
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {product.name} <span dir="ltr">· {product.sku}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            تكلفة القطعة (ر.س)
            <input
              autoFocus
              type="number"
              min="0.01"
              max="1000000"
              step="0.01"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-left outline-none focus:border-indigo-500"
              dir="ltr"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            ملاحظات (اختياري)
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={1000}
              placeholder="مثال: من فاتورة 2024"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </label>
          {validCost ? (
            <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950">
              <p className="font-bold">
                هيتقيّم {product.qty.toLocaleString("ar-SA")} قطعة ×{" "}
                {formatSar(unitCostHalalas)} ={" "}
                {formatSar(product.qty * unitCostHalalas)} ر.س مقابل رأس المال.
              </p>
              <ul className="mt-2 space-y-1 text-indigo-800">
                {product.branches.map((branch) => (
                  <li key={branch.branch_id}>
                    {branch.branch_name}: {branch.qty.toLocaleString("ar-SA")}{" "}
                    قطعة = {formatSar(branch.qty * unitCostHalalas)} ر.س
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              أدخل تكلفة من 0.01 إلى 1,000,000 ر.س.
            </p>
          )}
          {createAssignment.isError && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
            >
              {errorMessage(createAssignment.error)}
            </p>
          )}
          <div className="flex justify-start gap-2 pt-2">
            <button
              type="submit"
              disabled={!validCost || createAssignment.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createAssignment.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}{" "}
              تأكيد تحديد التكلفة
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AssignmentHistory({ productId }: { productId?: number }) {
  const { data, isLoading, isError, error } = useCostAssignments(productId);
  const cancelAssignment = useCancelCostAssignment();
  const [cancelTarget, setCancelTarget] = useState<CostAssignment | null>(null);
  const [reason, setReason] = useState("");
  const assignments = data?.data.assignments ?? [];

  const submitCancel = (event: React.FormEvent) => {
    event.preventDefault();
    if (!cancelTarget || !reason.trim() || cancelAssignment.isPending) return;
    cancelAssignment.mutate(
      { id: cancelTarget.id, reason: reason.trim() },
      {
        onSuccess: () => {
          setCancelTarget(null);
          setReason("");
        },
      },
    );
  };

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-slate-900">سجل تحديدات التكلفة</h2>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
        </div>
      ) : isError ? (
        <p role="alert" className="p-5 text-sm text-rose-700">
          {errorMessage(error)}
        </p>
      ) : assignments.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">
          لا توجد تحديدات تكلفة مسجلة.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm" dir="rtl">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">الصنف</th>
                <th className="px-4 py-3">التكلفة / قطعة</th>
                <th className="px-4 py-3">الكمية</th>
                <th className="px-4 py-3">القيمة</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">
                    {assignment.product.name}
                    <small className="block text-slate-500" dir="ltr">
                      {assignment.product.sku}
                    </small>
                  </td>
                  <td className="px-4 py-3">
                    {formatSar(assignment.unit_cost)} ر.س
                  </td>
                  <td className="px-4 py-3">{assignment.qty}</td>
                  <td className="px-4 py-3">
                    {formatSar(assignment.value)} ر.س
                  </td>
                  <td className="px-4 py-3">
                    {new Date(assignment.created_at).toLocaleDateString(
                      "ar-SA-u-ca-gregory",
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {assignment.cancelled_at ? "ملغاة" : "مفعّلة"}
                  </td>
                  <td className="px-4 py-3">
                    {!assignment.cancelled_at && (
                      <button
                        type="button"
                        onClick={() => {
                          setCancelTarget(assignment);
                          setReason("");
                          cancelAssignment.reset();
                        }}
                        className="rounded-lg bg-rose-50 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        إلغاء التحديد
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={submitCancel}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold">إلغاء تحديد التكلفة</h3>
            <p className="text-sm text-slate-600">
              سيُرفض الإلغاء إذا تحرك مخزون الصنف بعد التحديد.
            </p>
            <label className="block text-sm font-semibold">
              سبب الإلغاء
              <input
                required
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </label>
            {cancelAssignment.isError && (
              <p role="alert" className="text-sm text-rose-700">
                {errorMessage(cancelAssignment.error)}
              </p>
            )}
            <div className="flex gap-2">
              <button
                disabled={!reason.trim() || cancelAssignment.isPending}
                className="rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                تأكيد الإلغاء
              </button>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border px-4 py-2"
              >
                رجوع
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export function UnknownCostProductsPage() {
  const permissions = usePermissions();
  const adminUser = useAppStore((state) => state.adminUser);
  const branchSession = useAppStore((state) => state.branchSession);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] =
    useState<UnknownCostProduct | null>(null);
  const canManage =
    permissions.includes("*") || permissions.includes("inventory.manage");
  const canViewCost =
    permissions.includes("*") || permissions.includes("inventory.view_cost");
  const canUseAllBranches =
    adminUser?.role?.is_owner === true ||
    branchSession?.all_branches === true ||
    branchSession?.is_system_admin === true;
  const authorized = canManage && canViewCost && canUseAllBranches;
  const { data, isLoading, isError, error, refetch, isFetching } =
    useUnknownCostProducts(authorized);
  const products = data?.data.products ?? EMPTY_PRODUCTS;
  const requestedSku = searchParams.get("sku");

  useEffect(() => {
    if (!requestedSku || !products.length) return;
    const product = products.find(
      (item) => item.sku.toLowerCase() === requestedSku.toLowerCase(),
    );
    if (product) setSelectedProduct(product);
    else
      setSearchParams(
        (current) => {
          current.delete("sku");
          return current;
        },
        { replace: true },
      );
  }, [requestedSku, products, setSearchParams]);

  const totalQty = data?.data.total_qty ?? 0;
  const branchCount = useMemo(
    () =>
      new Set(
        products.flatMap((product) =>
          product.branches.map((branch) => branch.branch_id),
        ),
      ).size,
    [products],
  );

  if (!authorized) return <Navigate to="/dashboard" replace />;

  return (
    <main className="min-h-full bg-slate-50 p-4 md:p-6" dir="rtl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-indigo-700 to-slate-950 p-6 text-white shadow-sm">
        <div>
          <Link
            to="/inventory"
            className="mb-3 inline-flex items-center gap-2 text-sm text-indigo-100 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" /> العودة للمخزون
          </Link>
          <h1 className="text-2xl font-bold">أصناف بدون تكلفة</h1>
          <p className="mt-1 text-sm text-indigo-100">
            تحديد تكلفة المخزون القديم على مستوى جميع الفروع
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
          <Coins className="h-5 w-5" />
          <span className="font-semibold">
            {products.length} صنف · {totalQty.toLocaleString("ar-SA")} قطعة ·{" "}
            {branchCount} فرع
          </span>
        </div>
      </header>
      <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p>
          تحديد التكلفة يقيّم الكمية الحالية في كل الفروع ويسجلها مقابل رأس
          المال. راجع الكمية والتكلفة قبل التأكيد.
        </p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">
              المخزون الذي يحتاج تكلفة
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              تُعرض الأصناف التي لديها كمية مسجلة بدون تكلفة
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />{" "}
            تحديث
          </button>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : isError ? (
          <div role="alert" className="p-6 text-rose-700">
            تعذر تحميل الأصناف: {errorMessage(error)}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-500">
            <PackageSearch className="h-10 w-10 text-slate-300" />
            <p className="font-semibold">لا توجد أصناف بمخزون بدون تكلفة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-right text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3">الصنف</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">تكلفة الكارت</th>
                  <th className="px-4 py-3">إجمالي الكمية</th>
                  <th className="px-4 py-3">تفصيل الفروع</th>
                  <th className="px-4 py-3">الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.product_id}
                    className="border-t border-slate-100 align-top hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {product.name}
                    </td>
                    <td className="px-4 py-4" dir="ltr">
                      {product.sku}
                    </td>
                    <td className="px-4 py-4">
                      {product.catalog_cost == null
                        ? "غير محددة"
                        : `${formatSar(product.catalog_cost)} ر.س`}
                    </td>
                    <td className="px-4 py-4 font-bold">
                      {product.qty.toLocaleString("ar-SA")}
                    </td>
                    <td className="px-4 py-4">
                      <ul className="space-y-1">
                        {product.branches.map((branch) => (
                          <li key={branch.branch_id}>
                            {branch.branch_name}:{" "}
                            {branch.qty.toLocaleString("ar-SA")}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500"
                      >
                        حدد التكلفة
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <AssignmentHistory />
      {selectedProduct && (
        <AssignmentDialog
          product={selectedProduct}
          onClose={() => {
            setSelectedProduct(null);
            if (searchParams.has("sku")) setSearchParams({}, { replace: true });
          }}
        />
      )}
    </main>
  );
}
