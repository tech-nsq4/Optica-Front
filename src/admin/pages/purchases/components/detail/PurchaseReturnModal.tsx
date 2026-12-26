import { useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import { ApiError } from "@/shared/services/api";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useCreatePurchaseReturn } from "@/admin/hooks/usePurchases";
import type { PurchaseInvoice, PurchaseLine, RefundMethod } from "@/admin/services/purchases.service";
import { todayRiyadh } from "../../helpers/format";

const formatSar = (halalas: number) => (halalas / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function getReturnableQty(line: PurchaseLine) {
  return Math.max(0, line.returnable_qty ?? line.qty - (line.returned_qty ?? 0));
}

function estimateLineReturn(line: PurchaseLine, qty: number) {
  if (line.qty <= 0) return { subtotal: 0, vat: 0, total: 0 };
  const subtotal = Math.round((line.subtotal * qty) / line.qty);
  const vat = Math.round((line.vat * qty) / line.qty);
  return { subtotal, vat, total: subtotal + vat };
}

export function PurchaseReturnModal({ purchase, onClose, onSuccess }: { purchase: PurchaseInvoice; onClose: () => void; onSuccess: () => void }) {
  const canViewCost = useHasPermission("inventory.view_cost");
  const createReturn = useCreatePurchaseReturn(purchase.id);
  const [returnDate, setReturnDate] = useState(todayRiyadh());
  const [reason, setReason] = useState("");
  const [quantities, setQuantities] = useState<Record<number, string>>({});
  const [includeRefund, setIncludeRefund] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundMethod, setRefundMethod] = useState<RefundMethod>("cash");
  const [refundReference, setRefundReference] = useState("");

  const lines = (purchase.lines ?? []).filter((line) => getReturnableQty(line) > 0);
  const selectedLines = lines.flatMap((line) => {
    const qty = Number(quantities[line.id] ?? 0);
    return Number.isInteger(qty) && qty > 0 ? [{ line, qty, estimate: estimateLineReturn(line, qty) }] : [];
  });
  const totals = selectedLines.reduce((sum, item) => ({
    subtotal: sum.subtotal + item.estimate.subtotal,
    vat: sum.vat + item.estimate.vat,
    total: sum.total + item.estimate.total,
  }), { subtotal: 0, vat: 0, total: 0 });
  const refundHalalas = Math.round((Number(refundAmount) || 0) * 100);
  const maxRefund = Math.max(0, (purchase.supplier_credit ?? 0) + totals.total);
  const lineQtyInvalid = lines.some((line) => {
    const value = quantities[line.id];
    if (!value) return false;
    const qty = Number(value);
    return !Number.isInteger(qty) || qty < 1 || qty > getReturnableQty(line);
  });
  const refundInvalid = includeRefund && (
    refundHalalas <= 0 || (canViewCost && refundHalalas > maxRefund)
  );
  const canSubmit = selectedLines.length > 0 && !lineQtyInvalid && !!returnDate && !refundInvalid && !createReturn.isPending;
  const apiErrors = createReturn.error instanceof ApiError ? createReturn.error.errors : undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    createReturn.mutate({
      return_date: returnDate,
      reason: reason.trim() || undefined,
      lines: selectedLines.map(({ line, qty }) => ({ purchase_line_id: line.id, qty })),
      ...(includeRefund ? { refund: { amount: refundHalalas, method: refundMethod, ...(refundReference.trim() ? { reference: refundReference.trim() } : {}) } } : {}),
    }, { onSuccess });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 md:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="purchase-return-title" className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" dir="rtl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 md:px-6">
          <div><h2 id="purchase-return-title" className="text-xl font-bold text-slate-900">مرتجع للمورد</h2><p className="mt-1 text-sm text-slate-500">الفاتورة {purchase.number} · {purchase.supplier?.name} · {purchase.branch?.name}</p></div>
          <button type="button" aria-label="إغلاق" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </header>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-4 overflow-y-auto p-5 md:p-6">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[720px] text-right text-sm">
                <thead className="bg-slate-50 text-slate-600"><tr><th className="px-3 py-3">الصنف</th><th className="px-3 py-3">المشترى</th><th className="px-3 py-3">اللي رجع</th><th className="px-3 py-3">المتاح</th><th className="px-3 py-3">كمية المرتجع</th>{canViewCost && <th className="px-3 py-3">قيمة تقديرية</th>}</tr></thead>
                <tbody>{lines.map((line) => {
                  const returnable = getReturnableQty(line);
                  const qty = Number(quantities[line.id] ?? 0);
                  const estimate = estimateLineReturn(line, Number.isInteger(qty) ? qty : 0);
                  return <tr key={line.id} className="border-t border-slate-100"><td className="px-3 py-3 font-semibold">{line.name}<small className="block text-slate-500" dir="ltr">{line.sku}</small></td><td className="px-3 py-3">{line.qty}</td><td className="px-3 py-3">{line.returned_qty ?? line.qty - returnable}</td><td className="px-3 py-3 font-bold">{returnable}</td><td className="px-3 py-3"><input aria-label={`كمية مرتجع ${line.name}`} type="number" min="0" max={returnable} step="1" value={quantities[line.id] ?? ""} onChange={(event) => setQuantities((current) => ({ ...current, [line.id]: event.target.value }))} className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-left focus:border-indigo-500 focus:outline-none" dir="ltr" /></td>{canViewCost && <td className="px-3 py-3">{qty > 0 ? `${formatSar(estimate.total)} ر.س` : "—"}</td>}</tr>;
                })}</tbody>
              </table>
            </div>
            {lines.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">مافيش كميات متاحة للمرتجع في الفاتورة دي.</p>}
            {lineQtyInvalid && <p className="text-sm text-rose-700">كمية الإرجاع لازم تكون عددًا صحيحًا ولا تتجاوز الكمية المتاحة.</p>}
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-semibold text-slate-700">تاريخ المرتجع<input type="date" min={purchase.invoice_date} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="block text-sm font-semibold text-slate-700">سبب المرتجع (اختياري)<input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} placeholder="مثال: كسر في الشحنة" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
            </div>
            {canViewCost && <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950"><div className="flex justify-between gap-3"><span>الصافي التقديري</span><strong>{formatSar(totals.subtotal)} ر.س</strong></div><div className="mt-1 flex justify-between gap-3"><span>الضريبة التقديرية</span><strong>{formatSar(totals.vat)} ر.س</strong></div><div className="mt-2 flex justify-between gap-3 border-t border-indigo-100 pt-2"><span className="font-bold">إجمالي المرتجع التقديري</span><strong>{formatSar(totals.total)} ر.س</strong></div><p className="mt-2 text-xs text-indigo-700">القيمة النهائية يحسبها السيرفر عند التسجيل.</p></div>}
            {purchase.paid > 0 && <div className="space-y-3 rounded-xl border border-slate-200 p-4"><label className="flex items-center gap-2 text-sm font-semibold text-slate-800"><input type="checkbox" checked={includeRefund} onChange={(event) => setIncludeRefund(event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" /> المورد رجّع فلوس</label>{includeRefund && <div className="grid gap-3 md:grid-cols-3"><label className="text-sm font-medium text-slate-700">مبلغ الاسترداد (ر.س)<input type="number" min="0.01" step="0.01" value={refundAmount} onChange={(event) => setRefundAmount(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" dir="ltr" /></label><label className="text-sm font-medium text-slate-700">طريقة الاسترداد<select value={refundMethod} onChange={(event) => setRefundMethod(event.target.value as RefundMethod)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"><option value="cash">كاش</option><option value="transfer">تحويل</option><option value="cheque">شيك</option></select></label><label className="text-sm font-medium text-slate-700">المرجع (اختياري)<input value={refundReference} onChange={(event) => setRefundReference(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" /></label>{canViewCost && <p className="md:col-span-3 text-xs text-slate-500">المتاح للاسترداد حسب التقدير الحالي حتى {formatSar(maxRefund)} ر.س.</p>}{refundInvalid && <p className="md:col-span-3 text-sm text-rose-700">أدخل مبلغًا أكبر من صفر ولا يتجاوز المبلغ المتوقع أن يكون المورد مدينًا به.</p>}</div>}</div>}
            {createReturn.isError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"><p>{createReturn.error.message}</p>{apiErrors && <ul className="mt-2 list-inside list-disc">{Object.entries(apiErrors).map(([field, messages]) => <li key={field}>{field}: {messages.join("، ")}</li>)}</ul>}</div>}
          </div>
          <footer className="flex flex-wrap justify-start gap-2 border-t border-slate-100 px-5 py-4 md:px-6"><button type="submit" disabled={!canSubmit} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">{createReturn.isPending && <Loader2 className="h-4 w-4 animate-spin" />} تسجيل المرتجع</button><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700">إلغاء</button></footer>
        </form>
      </section>
    </div>
  );
}
