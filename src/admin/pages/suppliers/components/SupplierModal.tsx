import { X, Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  useCreateSupplier,
  useUpdateSupplier,
} from "@/admin/hooks/useSuppliers";
import type { Supplier } from "@/admin/services/suppliers.service";
import { useSupplierForm } from "../hooks";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SupplierModal({
  supplier,
  onClose,
}: {
  supplier: Supplier | null;
  onClose: () => void;
}) {
  const isEdit = !!supplier;
  const form = useSupplierForm(supplier);

  const createMut = useCreateSupplier();
  const updateMut = useUpdateSupplier();

  const isPending = createMut.isPending || updateMut.isPending;
  const error = createMut.error || updateMut.error;
  const errMsg = error instanceof Error ? error.message : "";

  function handleSave() {
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      is_active: form.isActive,
    };

    if (isEdit) {
      updateMut.mutate({ id: supplier.id, payload }, { onSuccess: onClose });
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
        className="w-full max-w-md rounded-2xl bg-white p-6"
        style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800">
            {isEdit ? "تعديل المورد" : "مورد جديد"}
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 text-right">
              اسم المورد <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => form.setName(e.target.value)}
              placeholder="مثال: مورد العدسات"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-indigo-300 focus:bg-white transition text-right"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 text-right">
              رقم الجوال <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={e => form.setPhone(e.target.value)}
              placeholder="5xxxxxxxx"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-indigo-300 focus:bg-white transition text-right"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 text-right">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={form.email}
              onChange={e => form.setEmail(e.target.value)}
              placeholder="supplier@example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-indigo-300 focus:bg-white transition text-right"
            />
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-slate-700">نشط</span>
            <button
              onClick={() => form.setIsActive(v => !v)}
              className={cn(
                "relative h-6 w-11 rounded-full transition cursor-pointer",
                form.isActive ? "bg-indigo-600" : "bg-slate-200"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all",
                  form.isActive ? "left-0.5" : "right-0.5"
                )}
              />
            </button>
          </div>
        </div>

        {errMsg && (
          <p className="mt-3 text-xs text-red-500 text-right">{errMsg}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || !form.name.trim() || !form.phone.trim()}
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
