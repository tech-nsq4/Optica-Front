import { Plus, Trash2, Package } from "lucide-react";
import { useState } from "react";
import type { InventoryProduct } from "@/admin/services/inventory.service";
import type { PurchaseLinePayload } from "@/admin/services/purchases.service";
import { formatAmount, parseMoneyToHalalas } from "../../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface PurchaseLinesSectionProps {
  lines: PurchaseLinePayload[];
  products: InventoryProduct[];
  onLinesChange: (lines: PurchaseLinePayload[]) => void;
  validationErrors: Record<string, string>;
}

export function PurchaseLinesSection({
  lines,
  products,
  onLinesChange,
  validationErrors,
}: PurchaseLinesSectionProps) {
  const [selectedProductId, setSelectedProductId] = useState<number | "">("");
  const [qty, setQty] = useState("1");
  const [unitCost, setUnitCost] = useState("");
  const [localError, setLocalError] = useState("");

  // أخطاء الأسطر من الباك اند: "lines" أو "lines.0.qty" ...
  const lineErrors = Object.entries(validationErrors)
    .filter(([key]) => key === "lines" || key.startsWith("lines."))
    .map(([, message]) => message);

  const handleAddLine = () => {
    setLocalError("");
    if (selectedProductId === "") {
      setLocalError("اختر منتجاً");
      return;
    }

    const product = products.find((p) => p.id === selectedProductId);
    if (!product) {
      setLocalError("المنتج غير موجود");
      return;
    }

    const qtyNum = Number(qty);
    if (!Number.isInteger(qtyNum) || qtyNum < 1) {
      setLocalError("الكمية يجب أن تكون عدداً صحيحاً أكبر من صفر");
      return;
    }

    const costHalalas = parseMoneyToHalalas(unitCost);
    if (costHalalas === null) {
      setLocalError("سعر الوحدة غير صحيح (أرقام فقط، حتى خانتين عشريتين)");
      return;
    }

    onLinesChange([
      ...lines,
      { product_id: product.id, qty: qtyNum, unit_cost: costHalalas },
    ]);

    setSelectedProductId("");
    setQty("1");
    setUnitCost("");
  };

  const handleRemoveLine = (index: number) => {
    onLinesChange(lines.filter((_, i) => i !== index));
  };

  const getProductName = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    return product ? `${product.name} (${product.sku})` : `Product #${productId}`;
  };

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4">
        الأصناف <span className="text-rose-500">*</span>
      </h3>

      {/* Add Line Form */}
      <div className="mb-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Product */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              المنتج
            </label>
            <select
              value={selectedProductId}
              onChange={(e) =>
                setSelectedProductId(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">اختر منتج...</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} - {product.sku}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              الكمية
            </label>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              min="1"
              step="1"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Unit Cost */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              سعر الوحدة (ر.س)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              dir="ltr"
            />
          </div>
        </div>

        {localError && (
          <p className="mt-2 text-xs text-rose-500">{localError}</p>
        )}

        <button
          type="button"
          onClick={handleAddLine}
          disabled={!selectedProductId || !qty || !unitCost}
          className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
          إضافة
        </button>
      </div>

      {/* Validation Errors (server) */}
      {lineErrors.length > 0 && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-600">
          {lineErrors.map((m, i) => (
            <p key={i}>{m}</p>
          ))}
        </div>
      )}

      {/* Lines Table */}
      {lines.length === 0 ? (
        <div className="py-8 text-center">
          <Package className="h-12 w-12 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">لم يتم إضافة أصناف بعد</p>
          <p className="text-xs text-slate-400 mt-1">
            استخدم النموذج أعلاه لإضافة منتجات
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">المنتج</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">الكمية</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">سعر الوحدة</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-slate-600">المجموع</th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-slate-600 w-16">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr
                  key={index}
                  className="border-b border-slate-50 hover:bg-slate-50 transition"
                >
                  <td className="px-3 py-3">
                    <p className="text-sm font-medium text-slate-700">
                      {getProductName(line.product_id)}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-slate-700 tabular-nums">{line.qty}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm text-slate-700 tabular-nums" dir="ltr">
                      {formatAmount(line.unit_cost)} ر.س
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-sm font-semibold text-slate-800 tabular-nums" dir="ltr">
                      {formatAmount(line.qty * line.unit_cost)} ر.س
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(index)}
                      aria-label="حذف السطر"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-rose-50 text-rose-500 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
