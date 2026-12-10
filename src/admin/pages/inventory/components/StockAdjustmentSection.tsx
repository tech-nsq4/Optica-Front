import { AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SectionCard } from "./FormFields";
import React from "react";

export function StockAdjustmentSection({
  branches,
  productData,
  stockAdjustments,
  setStockAdjustments,
}: {
  branches: any[];
  productData: any;
  stockAdjustments: Record<number, string>;
  setStockAdjustments: React.Dispatch<React.SetStateAction<Record<number, string>>>;
}) {
  return (
    <SectionCard
      label="الأرصدة في الفروع"
      hint="تعديل الكميات المتاحة. استخدم بحذر: يُفضل الاستلام الموثق."
    >
      <div className="space-y-3">
        {branches.length === 0 ? (
          <p className="text-sm text-slate-400">لا توجد فروع</p>
        ) : (
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-sm" dir="rtl">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wide">
                    الفرع
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wide">
                    الكمية الحالية
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wide">
                    الكمية الجديدة
                  </th>
                </tr>
              </thead>
              <tbody>
                {branches.map(branch => {
                  const currentStock = productData?.data.product.stock_by_branch?.find(
                    (s: any) => s.branch_id === branch.id
                  );
                  const currentQty = currentStock?.qty ?? 0;
                  const newQty = stockAdjustments[branch.id] ?? String(currentQty);
                  const hasChanged = newQty !== String(currentQty);

                  return (
                    <tr
                      key={branch.id}
                      className={cn(
                        "border-b border-slate-100 transition",
                        hasChanged && "bg-amber-50"
                      )}
                    >
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {branch.name}
                        <span className="text-xs text-slate-400 mr-2">
                          ({branch.code})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold",
                            currentQty === 0
                              ? "bg-red-100 text-red-600"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {currentQty}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[120px]">
                          <input
                            type="number"
                            min="0"
                            value={newQty}
                            onChange={e =>
                              setStockAdjustments(prev => ({
                                ...prev,
                                [branch.id]: e.target.value,
                              }))
                            }
                            className={cn(
                              "w-full rounded-lg border bg-white px-3 py-1.5 text-sm outline-none transition text-left",
                              hasChanged
                                ? "border-amber-400 bg-amber-50 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                                : "border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            )}
                            dir="ltr"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            <strong>تنبيه:</strong> تعديل الأرصدة مباشرة يتجاوز نظام الاستلام الموثق.
            استخدم فواتير الشراء للحصول على تتبع دقيق للتكلفة والمورد.
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
