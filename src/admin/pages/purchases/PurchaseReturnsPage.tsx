import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { usePurchaseReturns } from "@/admin/hooks/usePurchases";
import { useSuppliers } from "@/admin/hooks/useSuppliers";
import { useAppStore } from "@/shared/store/useAppStore";

const formatSar = (halalas: number) =>
  (halalas / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function PurchaseReturnsPage() {
  const canView = useHasPermission("purchases.view");
  const canViewCost = useHasPermission("inventory.view_cost");
  const branchSession = useAppStore((state) => state.branchSession);
  const selectedBranchId = useAppStore((state) => state.selectedBranchId);
  const isRestricted = !!branchSession && !branchSession.all_branches && !branchSession.is_system_admin;
  const [searchParams] = useSearchParams();
  const [supplierId, setSupplierId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [purchaseInvoiceId, setPurchaseInvoiceId] = useState(
    searchParams.get("purchase_invoice_id") ?? "",
  );
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const effectiveBranch = isRestricted
    ? undefined
    : branchId === "all"
      ? null
      : branchId
        ? Number(branchId)
        : (selectedBranchId ?? undefined);
  const { data, isLoading, isError, error } = usePurchaseReturns(
    {
      supplier_id: supplierId ? Number(supplierId) : undefined,
      branch_id: effectiveBranch,
      purchase_invoice_id: purchaseInvoiceId
        ? Number(purchaseInvoiceId)
        : undefined,
      from: from || undefined,
      to: to || undefined,
      per_page: 25,
      page: page > 1 ? page : undefined,
    },
    canView,
  );
  const { data: suppliersData } = useSuppliers(canView);
  const returns = data?.data.returns ?? [];
  const meta = data?.meta;
  const branchOptions = branchSession?.branches ?? [];

  if (!canView) return <Navigate to="/dashboard" replace />;

  return (
    <main className="min-h-full space-y-5 p-5" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-indigo-700 to-slate-950 p-6 text-white shadow-sm">
        <div>
          <Link
            to="/purchases"
            className="mb-3 inline-flex items-center gap-2 text-sm text-indigo-100 hover:text-white"
          >
            <ArrowLeftRight className="h-4 w-4" /> المشتريات
          </Link>
          <h1 className="text-2xl font-bold">مرتجعات المشتريات</h1>
          <p className="mt-1 text-sm text-indigo-100">
            سجل المرتجعات للمورد، الأحدث أولًا
          </p>
        </div>
        <div className="rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold">
          {meta?.total ?? 0} مرتجع
        </div>
      </header>

      <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-xs font-semibold text-slate-600">
          المورد
          <select
            value={supplierId}
            onChange={(event) => {
              setSupplierId(event.target.value);
              setPage(1);
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="">كل الموردين</option>
            {(suppliersData?.data.suppliers ?? []).map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>
        {!isRestricted && <label className="text-xs font-semibold text-slate-600">
          الفرع
          <select
            value={branchId}
            onChange={(event) => {
              setBranchId(event.target.value);
              setPage(1);
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="">استخدم اختيار الفرع الحالي</option>
            <option value="all">كل الفروع</option>
            {branchOptions.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>}
        <label className="text-xs font-semibold text-slate-600">
          رقم فاتورة الشراء
          <input
            type="number"
            min="1"
            value={purchaseInvoiceId}
            onChange={(event) => {
              setPurchaseInvoiceId(event.target.value);
              setPage(1);
            }}
            placeholder="كل الفواتير"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          من تاريخ
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          إلى تاريخ
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </label>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : isError ? (
          <p role="alert" className="p-6 text-rose-700">
            تعذر تحميل مرتجعات المشتريات:{" "}
            {error instanceof Error ? error.message : "حدث خطأ غير متوقع"}
          </p>
        ) : returns.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-500">
            <RotateCcw className="h-10 w-10 text-slate-300" />
            <p>لا توجد مرتجعات في الفلاتر المحددة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-right text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">رقم المرتجع</th>
                  <th className="px-4 py-3">التاريخ</th>
                  <th className="px-4 py-3">فاتورة الشراء</th>
                  <th className="px-4 py-3">المورد</th>
                  <th className="px-4 py-3">الفرع</th>
                  <th className="px-4 py-3">القطع</th>
                  {canViewCost && (
                    <>
                      <th className="px-4 py-3">الإجمالي</th>
                      <th className="px-4 py-3">الاسترداد</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {returns.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/purchase-returns/${item.id}`}
                        className="font-bold text-indigo-700 hover:underline"
                      >
                        {item.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{item.return_date}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/purchases/${item.purchase.id}`}
                        className="text-indigo-700 hover:underline"
                      >
                        {item.purchase.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{item.supplier.name}</td>
                    <td className="px-4 py-3">{item.branch.name}</td>
                    <td className="px-4 py-3">{item.pieces_count}</td>
                    {canViewCost && (
                      <>
                        <td className="px-4 py-3">
                          {item.total == null
                            ? "—"
                            : `${formatSar(item.total)} ر.س`}
                        </td>
                        <td className="px-4 py-3">
                          {item.refund_amount == null
                            ? "—"
                            : `${formatSar(item.refund_amount)} ر.س`}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {meta && meta.last_page > 1 && (
          <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <span className="text-sm text-slate-500">
              صفحة {meta.current_page} من {meta.last_page}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={page >= meta.last_page}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </footer>
        )}
      </section>
    </main>
  );
}
