import { useState } from "react";
import { Plus, Pencil, X, Check, Loader2, Tag } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { timeZoneForApiValue } from "@/shared/utils/date";
import { SHADOW } from "../settingsData";
import { Field } from "./shared/Field";
import { Toggle } from "./shared/Toggle";
import {
  useAdminBrands,
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
} from "@/admin/hooks/useBrands";
import type { Brand } from "@/admin/services/brands.service";

// ─── Modal (إضافة / تعديل) ────────────────────────────────────────────────────

function BrandModal({
  brand,
  onClose,
}: {
  brand: Brand | null;
  onClose: () => void;
}) {
  const isEdit = !!brand;

  const [name,     setName]     = useState(brand?.name      ?? "");
  const [isActive, setIsActive] = useState(brand?.is_active ?? true);

  const createMut = useCreateBrand();
  const updateMut = useUpdateBrand(brand?.id ?? 0);

  const isPending = createMut.isPending || updateMut.isPending;
  const error     = createMut.error     || updateMut.error;
  const errMsg    = error instanceof Error ? error.message : "";

  function handleSave() {
    const payload = { name: name.trim(), is_active: isActive };
    if (isEdit) {
      updateMut.mutate(payload, { onSuccess: onClose });
    } else {
      createMut.mutate(payload, { onSuccess: onClose });
    }
  }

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
            {isEdit ? "تعديل الماركة" : "ماركة جديدة"}
          </h3>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <Field
            label="اسم الماركة"
            value={name}
            onChange={setName}
            placeholder="مثال: Ray-Ban"
            required
          />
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
            disabled={isPending || !name.trim()}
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

export function BrandsTab() {
  const { data, isLoading } = useAdminBrands();
  const brands = data?.data.brands ?? [];

  const deleteMut = useDeleteBrand();

  const [modal,       setModal]       = useState<Brand | null | "new">(null);
  const [deletingId,  setDeletingId]  = useState<number | null>(null);

  function handleDelete(id: number) {
    setDeletingId(id);
    deleteMut.mutate(id, { onSettled: () => setDeletingId(null) });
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
            ماركة جديدة
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{brands.length} ماركة</span>
            <h2 className="text-sm font-bold text-slate-800">الماركات</h2>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : brands.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <Tag className="h-8 w-8 opacity-30" />
            <p className="text-sm">لا توجد ماركات بعد.</p>
          </div>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["الماركة", "الحالة", "تاريخ الإضافة", ""].map(h => (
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
              {brands.map(b => (
                <tr key={b.id} className="hover:bg-slate-50 transition">
                  {/* Name */}
                  <td className="px-5 py-3 font-semibold text-slate-800">
                    {b.name}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        b.is_active
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-400"
                      )}
                    >
                      ● {b.is_active ? "نشطة" : "موقوفة"}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-3 text-xs text-slate-400">
                    {new Date(b.created_at).toLocaleDateString("ar-SA", {
                      timeZone: timeZoneForApiValue(b.created_at),
                    })}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      {/* Edit */}
                      <button
                        onClick={() => setModal(b)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(b.id)}
                        disabled={deletingId === b.id}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition cursor-pointer disabled:opacity-40"
                      >
                        {deletingId === b.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                      </button>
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
        <BrandModal
          brand={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
