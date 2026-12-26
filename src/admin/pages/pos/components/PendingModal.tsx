import { X, Clock, ShoppingCart, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { BUSINESS_TIMEZONE } from "@/shared/utils/date";
import { usePOSProducts, useDeleteHold } from "@/admin/hooks/usePOS";
import type { SaleHold } from "@/admin/services/pos.service";
import type { CartItem } from "../POSPage";

interface Props {
  holds: SaleHold[];
  branchId: number;
  onClose: () => void;
  onRestore: (items: CartItem[], draft: SaleHold["payload"]["order"], salespersonId: number | null) => void;
}

export function PendingModal({ holds, branchId, onClose, onRestore }: Props) {
  const { data: productsData } = usePOSProducts({ branch_id: branchId });
  const deleteHold = useDeleteHold();
  const products = productsData?.data.products ?? [];

  function handleRestore(hold: SaleHold) {
    // Match lines with actual products
    const items: CartItem[] = hold.payload.lines
      .map(line => {
        const product = products.find(p => p.id === line.product_id);
        return product ? { product, qty: line.qty } : null;
      })
      .filter((item): item is CartItem => item !== null);
    
    onRestore(items, hold.payload.order ?? null, hold.payload.salesperson_id ?? null);
    // Delete the hold after restoring
    deleteHold.mutate(hold.id);
  }

  function handleDelete(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (confirm("هل تريد حذف هذه السلة المعلقة؟")) {
      deleteHold.mutate(id);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">السلال المعلقة</h2>
              <p className="text-sm text-slate-500">{holds.length} سلة معلقة</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-6">
          {holds.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
              <ShoppingCart className="h-12 w-12" strokeWidth={1.5} />
              <p className="text-sm">لا توجد سلال معلقة</p>
            </div>
          ) : (
            <div className="space-y-3">
              {holds.map(hold => {
                const itemCount = hold.payload.lines.reduce((sum, l) => sum + l.qty, 0);
                
                return (
                  <div
                    key={hold.id}
                    className={cn(
                      "cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition",
                      "hover:border-indigo-300 hover:bg-white hover:shadow-md"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4" onClick={() => handleRestore(hold)}>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-700">{hold.label}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {itemCount} قطعة · {new Date(hold.created_at).toLocaleString("ar-SA", {
                            dateStyle: "short",
                            timeStyle: "short",
                            timeZone: BUSINESS_TIMEZONE,
                          })}
                        </p>
                      </div>
                      <button
                        onClick={e => handleDelete(hold.id, e)}
                        disabled={deleteHold.isPending}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {deleteHold.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
