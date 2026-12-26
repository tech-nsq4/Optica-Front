import { useState } from "react";
import { X } from "lucide-react";
import { useCreateProviderSettlement } from "@/admin/hooks/useTreasury";
import { useEffectiveBranchContext as useBranchContext } from "@/admin/hooks/useBranchContext";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type { TreasuryProvider } from "@/admin/services/treasury.service";

export function CreateSettlementDialog({
  lockedUntil,
  onClose,
  onSuccess,
}: {
  lockedUntil: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const branchId = useBranchContext();
  const createMut = useCreateProviderSettlement();

  const [settleDate, setSettleDate] = useState(todayBusinessDateKey());
  const [provider, setProvider] = useState<TreasuryProvider>("تمارا");
  const [gross, setGross] = useState("0.00");
  const [fee, setFee] = useState("0.00");
  const [feeTax, setFeeTax] = useState("0.00");
  const [reference, setReference] = useState("");

  // Auto-calculate fee tax (15%)
  const handleFeeChange = (value: string) => {
    setFee(value);
    const feeNum = parseFloat(value || "0");
    const taxNum = feeNum * 0.15;
    setFeeTax(taxNum.toFixed(2));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId) return;
    if (lockedUntil && settleDate <= lockedUntil && !window.confirm(`تاريخ التسوية ${settleDate} يقع داخل الفترة المقفولة حتى ${lockedUntil}. السيرفر قد يرفض التسجيل. هل تريد المتابعة؟`)) return;

    const grossHalalas = Math.round(parseFloat(gross || "0") * 100);
    const feeHalalas = Math.round(parseFloat(fee || "0") * 100);
    const feeTaxHalalas = Math.round(parseFloat(feeTax || "0") * 100);

    createMut.mutate(
      {
        branch_id: branchId,
        provider,
        settle_date: settleDate,
        gross: grossHalalas,
        fee: feeHalalas,
        fee_tax: feeTaxHalalas,
        reference: reference.trim() || null,
      },
      {
        onSuccess,
      }
    );
  };

  const netAmount =
    parseFloat(gross || "0") - parseFloat(fee || "0") - parseFloat(feeTax || "0");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-slate-900">تسوية مزود</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 transition"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              تاريخ التسوية
            </label>
            <input
              type="date"
              value={settleDate}
              onChange={(e) => setSettleDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          {/* Provider */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              المزود
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as TreasuryProvider)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="تمارا">تمارا</option>
              <option value="تابي">تابي</option>
            </select>
          </div>

          {/* Gross */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              الإجمالي (ر.س)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={gross}
              onChange={(e) => setGross(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          {/* Fee */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              العمولة (ر.س)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={fee}
              onChange={(e) => handleFeeChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          {/* Fee Tax (auto-calculated) */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ضريبة العمولة (15%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={feeTax}
              readOnly
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
            />
          </div>

          {/* Net (calculated) */}
          <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">الصافي</span>
              <span className="text-lg font-bold text-indigo-900 tabular-nums">
                {netAmount.toFixed(2)}
                <span className="text-sm font-normal text-slate-600 mr-1">ر.س</span>
              </span>
            </div>
          </div>

          {/* Reference */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              المرجع (اختياري)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="مثال: TAM-123"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={createMut.isPending}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={createMut.isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {createMut.isPending ? "جاري الحفظ..." : "حفظ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
