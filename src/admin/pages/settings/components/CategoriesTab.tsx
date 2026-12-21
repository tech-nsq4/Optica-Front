import { useState } from "react";
import { Plus, Pencil, X, Check, Loader2, LayoutGrid, Lock } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../settingsData";
import { Field } from "./shared/Field";
import { Toggle } from "./shared/Toggle";
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/admin/hooks/useCategories";
import type { Category } from "@/admin/services/categories.service";

// ─── Modal (إضافة / تعديل) ────────────────────────────────────────────────────

function CategoryModal({
  category,
  onClose,
}: {
  category: Category | null;
  onClose: () => void;
}) {
  const isEdit = !!category;

  const [name,               setName]               = useState(category?.name               ?? "");
  const [nameAr,             setNameAr]             = useState(category?.name_ar            ?? "");
  const [requiresBrand,      setRequiresBrand]      = useState(category?.requires_brand     ?? true);
  const [trackStockDefault,  setTrackStockDefault]  = useState(category?.track_stock_default ?? true);
  const [sort,               setSort]               = useState(String(category?.sort        ?? 100));
  const [isActive,           setIsActive]           = useState(category?.is_active          ?? true);

  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory(category?.id ?? 0);

  const isPending = createMut.isPending || updateMut.isPending;
  const error     = createMut.error     || updateMut.error;
  const errMsg    = error instanceof Error ? error.message : "";

  function handleSave() {
    const payload = {
      name:                 name.trim(),
      name_ar:              nameAr.trim(),
      requires_brand:       requiresBrand,
      track_stock_default:  trackStockDefault,
      sort:                 Number(sort) || 100,
      is_active:            isActive,
    };
    if (isEdit) {
      updateMut.mutate(payload, { onSuccess: onClose });
    } else {
      createMut.mutate(payload, { onSuccess: onClose });
    }
  }

  const isDisabled = isPending || !name.trim() || !nameAr.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-6"
        style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-base font-bold text-slate-800">
            {isEdit ? "تعديل الفئة" : "فئة جديدة"}
          </h3>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <Field
            label="الاسم (English)"
            value={name}
            onChange={setName}
            placeholder="مثال: Kids frames"
            required
          />
          <Field
            label="الاسم بالعربي"
            value={nameAr}
            onChange={setNameAr}
            placeholder="مثال: إطارات أطفال"
            required
          />
          <Field
            label="الترتيب"
            value={sort}
            onChange={setSort}
            placeholder="100"
          />

          <div className="flex items-center justify-between">
            <Toggle checked={requiresBrand} onChange={() => setRequiresBrand(v => !v)} />
            <span className="text-sm text-slate-700">تتطلب ماركة</span>
          </div>

          <div className="flex items-center justify-between">
            <Toggle checked={trackStockDefault} onChange={() => setTrackStockDefault(v => !v)} />
            <span className="text-sm text-slate-700">تتبّع المخزون افتراضياً</span>
          </div>

          <div className="flex items-center justify-between">
            <Toggle checked={isActive} onChange={() => setIsActive(v => !v)} />
            <span className="text-sm text-slate-700">نشطة</span>
          </div>
        </div>

        {errMsg && (
          <p className="mt-3 text-xs text-red-500 text-right">{errMsg}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={isDisabled}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export function CategoriesTab() {
  const { data, isLoading } = useAdminCategories();
  const categories = data?.data.categories ?? [];

  const deleteMut = useDeleteCategory();

  const [modal,      setModal]      = useState<Category | null | "new">(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteErr,  setDeleteErr]  = useState<string | null>(null);

  function handleDelete(cat: Category) {
    if (cat.is_system) return; // system categories cannot be deleted
    setDeletingId(cat.id);
    setDeleteErr(null);
    deleteMut.mutate(cat.id, {
      onError: (err) => setDeleteErr(err instanceof Error ? err.message : "حدث خطأ"),
      onSettled: () => setDeletingId(null),
    });
  }

  return (
    <div>
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <button
            onClick={() => setModal("new")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            فئة جديدة
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{categories.length} فئة</span>
            <h2 className="text-sm font-bold text-slate-800">فئات المنتجات</h2>
          </div>
        </div>

        {/* Error banner */}
        {deleteErr && (
          <div className="mx-6 mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs text-red-600 text-right">
            {deleteErr}
          </div>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <LayoutGrid className="h-8 w-8 opacity-30" />
            <p className="text-sm">لا توجد فئات بعد.</p>
          </div>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["الفئة", "النوع", "الحالة", ""].map(h => (
                  <th
                    key={h}
                    className="px-5 py-3 text-xs font-semibold text-slate-400"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-slate-50 transition">
                  {/* Name */}
                  <td className="px-5 py-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">{cat.name_ar}</span>
                      <span className="text-xs text-slate-400">{cat.name}</span>
                    </div>
                  </td>

                  {/* System / Custom badge */}
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        cat.is_system
                          ? "bg-slate-100 text-slate-500"
                          : "bg-indigo-50 text-indigo-600"
                      )}
                    >
                      {cat.is_system ? "افتراضية" : "مخصصة"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        cat.is_active
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-400"
                      )}
                    >
                      ● {cat.is_active ? "نشطة" : "موقوفة"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      {/* Edit */}
                      <button
                        onClick={() => setModal(cat)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                        title="تعديل"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete — disabled for system categories */}
                      {cat.is_system ? (
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-200 cursor-not-allowed"
                          title="لا يمكن حذف الفئات الافتراضية"
                        >
                          <Lock className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDelete(cat)}
                          disabled={deletingId === cat.id}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition cursor-pointer disabled:opacity-40"
                          title="حذف"
                        >
                          {deletingId === cat.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <X className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <CategoryModal
          category={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
