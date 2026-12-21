import { Loader2, Pencil, X, Package } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Supplier } from "@/admin/services/suppliers.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SuppliersTable({
  suppliers,
  isLoading,
  search,
  deletingId,
  onEdit,
  onDelete,
  onAddClick,
}: {
  suppliers: Supplier[];
  isLoading: boolean;
  search: string;
  deletingId: number | null;
  onEdit: (supplier: Supplier) => void;
  onDelete: (id: number) => void;
  onAddClick: () => void;
}) {
  if (isLoading) {
    return (
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </div>
    );
  }

  if (suppliers.length === 0) {
    return (
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
          <Package className="h-10 w-10 opacity-30" />
          <p className="text-sm">
            {search ? "لا توجد نتائج." : "لا يوجد موردين بعد."}
          </p>
          {!search && (
            <button
              onClick={onAddClick}
              className="mt-2 text-sm text-indigo-600 font-semibold hover:text-indigo-500 cursor-pointer"
            >
              أضف أول مورد
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl bg-white overflow-hidden"
      style={{ boxShadow: SHADOW }}
    >
      <table className="w-full text-right text-sm" dir="rtl">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="px-5 py-3 text-xs font-semibold text-slate-400">
              المورد
            </th>
            <th className="px-5 py-3 text-xs font-semibold text-slate-400">
              الجوال
            </th>
            <th className="px-5 py-3 text-xs font-semibold text-slate-400">
              البريد الإلكتروني
            </th>
            <th className="px-5 py-3 text-xs font-semibold text-slate-400">
              الحالة
            </th>
            <th className="px-5 py-3 text-xs font-semibold text-slate-400"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {suppliers.map(s => (
            <tr key={s.id} className="hover:bg-slate-50 transition">
              {/* Name */}
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm">
                    {s.name.charAt(0)}
                  </div>
                  <span className="font-semibold text-slate-800">{s.name}</span>
                </div>
              </td>

              {/* Phone */}
              <td className="px-5 py-4 text-slate-600 font-mono text-xs">
                {s.phone}
              </td>

              {/* Email */}
              <td className="px-5 py-4 text-slate-500 text-xs">
                {s.email || "—"}
              </td>

              {/* Status */}
              <td className="px-5 py-4">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold",
                    s.is_active
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  )}
                >
                  ● {s.is_active ? "نشط" : "موقوف"}
                </span>
              </td>

              {/* Actions */}
              <td className="px-5 py-4">
                <div className="flex items-center gap-1 justify-end">
                  {/* Edit */}
                  <button
                    onClick={() => onEdit(s)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => onDelete(s.id)}
                    disabled={deletingId === s.id}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition cursor-pointer disabled:opacity-40"
                  >
                    {deletingId === s.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
