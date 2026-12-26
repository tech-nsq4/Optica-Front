import { useState, type FormEvent } from "react";
import { FileSpreadsheet, Save } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { Supplier } from "@/admin/services/suppliers.service";
import type { InventoryProduct } from "@/admin/services/inventory.service";
import type {
  CreatePurchasePayload,
  PurchaseLinePayload,
  PurchasePaymentPayload,
  PaymentMethod,
} from "@/admin/services/purchases.service";
import { PurchaseLinesSection } from "./PurchaseLinesSection";
import { PurchaseLinesImportDialog } from "./PurchaseLinesImportDialog";
import {
  formatAmount,
  parseMoneyToHalalas,
  todayRiyadh,
} from "../../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";
const INPUT =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-rose-500 mt-1">{message}</p>;
}

interface PurchaseFormProps {
  suppliers: Supplier[];
  products: InventoryProduct[];
  branchId: number;
  isSubmitting: boolean;
  validationErrors: Record<string, string>;
  onSubmit: (payload: CreatePurchasePayload) => void;
  onCancel: () => void;
}

export function PurchaseForm({
  suppliers,
  products,
  branchId,
  isSubmitting,
  validationErrors,
  onSubmit,
  onCancel,
}: PurchaseFormProps) {
  const canPay = useHasPermission("purchases.pay");

  // Form state
  const [status, setStatus] = useState<"draft" | "posted">("draft");
  const [supplierId, setSupplierId] = useState<number | "">("");
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(todayRiyadh());
  const [dueDate, setDueDate] = useState("");
  const [taxRate, setTaxRate] = useState(15);
  const [priceMode, setPriceMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [discount, setDiscount] = useState("0.00");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<PurchaseLinePayload[]>([]);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Payment
  const [includePayment, setIncludePayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("0.00");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentReference, setPaymentReference] = useState("");

  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const errors = { ...validationErrors, ...localErrors };

  // Totals (تقدير للعرض فقط — الحساب النهائي من الباك اند)
  const discountHalalas = parseMoneyToHalalas(discount.trim() === "" ? "0" : discount);
  const discountValue = discountHalalas ?? 0;

  const subtotal = lines.reduce((sum, l) => sum + l.qty * l.unit_cost, 0);
  const taxable = Math.max(0, subtotal - discountValue);
  const vat = Math.round((taxable * taxRate) / 100);
  const total = taxable + vat;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errs: Record<string, string> = {};

    if (!supplierId) errs.supplier_id = "اختر المورد";
    if (!lines.length) errs.lines = "أضف صنفاً واحداً على الأقل";
    if (!invoiceDate) errs.invoice_date = "تاريخ الفاتورة مطلوب";
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
      errs.tax_rate = "معدل الضريبة يجب أن يكون بين 0 و100";
    }
    if (discountHalalas === null) {
      errs.discount = "الخصم غير صحيح (أرقام فقط، حتى خانتين عشريتين)";
    } else if (discountHalalas > subtotal) {
      errs.discount = "الخصم أكبر من المجموع الفرعي";
    }

    let payment: PurchasePaymentPayload | undefined;
    if (status === "posted" && includePayment && canPay) {
      const amountHalalas = parseMoneyToHalalas(paymentAmount);
      if (amountHalalas === null || amountHalalas <= 0) {
        errs["payment.amount"] = "مبلغ الدفعة غير صحيح";
      } else {
        payment = {
          amount: amountHalalas,
          method: paymentMethod,
          reference: paymentReference.trim() || null,
        };
      }
    }

    setLocalErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (
      status === "posted" &&
      !window.confirm(
        "سيتم ترحيل الفاتورة للمخزون وتحديث متوسط التكلفة مباشرة.\nهذه العملية لا يمكن التراجع عنها. هل تريد المتابعة؟"
      )
    ) {
      return;
    }

    const payload: CreatePurchasePayload = {
      status,
      supplier_id: Number(supplierId),
      branch_id: branchId,
      supplier_invoice_no: supplierInvoiceNo.trim() || null,
      invoice_date: invoiceDate,
      due_date: dueDate || null,
      tax_rate: taxRate,
      price_mode: priceMode,
      discount: discountValue,
      note: note.trim() || null,
      lines,
    };
    if (payment) payload.payment = payment;

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Basic Info */}
      <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <h3 className="text-sm font-bold text-slate-700 mb-4">معلومات الفاتورة</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Supplier */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              المورد <span className="text-rose-500">*</span>
            </label>
            <select
              value={supplierId}
              onChange={(e) =>
                setSupplierId(e.target.value ? Number(e.target.value) : "")
              }
              className={INPUT}
            >
              <option value="">اختر مورد...</option>
              {suppliers
                .filter((s) => s.is_active)
                .map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
            </select>
            <FieldError message={errors.supplier_id} />
          </div>

          {/* Supplier Invoice No */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              رقم فاتورة المورد
            </label>
            <input
              type="text"
              value={supplierInvoiceNo}
              onChange={(e) => setSupplierInvoiceNo(e.target.value)}
              placeholder="LX-55120"
              className={INPUT}
            />
            <FieldError message={errors.supplier_invoice_no} />
          </div>

          {/* Invoice Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              تاريخ الفاتورة <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className={INPUT}
            />
            <FieldError message={errors.invoice_date} />
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              تاريخ الاستحقاق
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={INPUT}
            />
            <FieldError message={errors.due_date} />
          </div>

          {/* Tax Rate */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              معدل الضريبة (%)
            </label>
            <input
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              min="0"
              max="100"
              step="0.01"
              className={INPUT}
            />
            <FieldError message={errors.tax_rate} />
          </div>

          {/* Price Mode */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              نوع السعر
            </label>
            <select
              value={priceMode}
              onChange={(e) =>
                setPriceMode(e.target.value as "exclusive" | "inclusive")
              }
              className={INPUT}
            >
              <option value="exclusive">غير شامل الضريبة</option>
              <option value="inclusive">شامل الضريبة</option>
            </select>
            <FieldError message={errors.price_mode} />
          </div>
        </div>

        {/* Discount */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            الخصم (ر.س)
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            placeholder="0.00"
            className={`${INPUT} md:w-64`}
            dir="ltr"
          />
          <FieldError message={errors.discount} />
        </div>

        {/* Note */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            ملاحظات
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="أي ملاحظات إضافية..."
            className={INPUT}
          />
          <FieldError message={errors.note} />
        </div>

        {/* Status */}
        <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={status === "posted"}
              onChange={(e) => setStatus(e.target.checked ? "posted" : "draft")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <span className="text-sm font-medium text-slate-700">
              ترحيل للمخزون مباشرة
            </span>
          </label>
          <p className="text-xs text-slate-500 mt-1 mr-6">
            سيتم تحديث المخزون ومتوسط التكلفة تلقائياً
          </p>
          <FieldError message={errors.status} />
          <FieldError message={errors.branch_id} />
        </div>
      </div>

      {/* Lines */}
      <div>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <FileSpreadsheet className="h-4 w-4" /> استيراد السطور من ملف
          </button>
        </div>
        <PurchaseLinesSection
          lines={lines}
          products={products}
          onLinesChange={setLines}
          validationErrors={errors}
        />
      </div>
      {isImportOpen && (
        <PurchaseLinesImportDialog
          onClose={() => setIsImportOpen(false)}
          onImport={(importedLines, mode) =>
            setLines((current) => mode === "replace" ? importedLines : [...current, ...importedLines])
          }
        />
      )}

      {/* Payment (فقط مع الترحيل ولمن لديه صلاحية purchases.pay) */}
      {status === "posted" && canPay && (
        <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
          <div className="flex items-center gap-2 mb-4">
            <input
              type="checkbox"
              id="includePayment"
              checked={includePayment}
              onChange={(e) => setIncludePayment(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <label
              htmlFor="includePayment"
              className="text-sm font-bold text-slate-700 cursor-pointer"
            >
              إضافة دفعة
            </label>
          </div>

          {includePayment && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  المبلغ (ر.س)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0.00"
                  className={INPUT}
                  dir="ltr"
                />
                <FieldError message={errors["payment.amount"]} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  طريقة الدفع
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className={INPUT}
                >
                  <option value="cash">نقداً</option>
                  <option value="transfer">تحويل بنكي</option>
                </select>
                <FieldError message={errors["payment.method"]} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  المرجع
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="TRX-1"
                  className={INPUT}
                />
                <FieldError message={errors["payment.reference"]} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary */}
      <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <h3 className="text-sm font-bold text-slate-700 mb-4">الملخص</h3>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">المجموع الفرعي</span>
            <span className="text-sm font-semibold text-slate-800 tabular-nums" dir="ltr">
              {formatAmount(subtotal)} ر.س
            </span>
          </div>

          {discountValue > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">الخصم</span>
              <span className="text-sm font-semibold text-rose-600 tabular-nums" dir="ltr">
                - {formatAmount(discountValue)} ر.س
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">الضريبة ({taxRate}%)</span>
            <span className="text-sm font-semibold text-slate-800 tabular-nums" dir="ltr">
              {formatAmount(vat)} ر.س
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <span className="text-base font-bold text-slate-800">الإجمالي</span>
            <span className="text-xl font-bold text-indigo-600 tabular-nums" dir="ltr">
              {formatAmount(total)} ر.س
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          {priceMode === "inclusive"
            ? "الأسعار شاملة الضريبة: الأرقام أعلاه تقديرية، والحساب النهائي يتم عند الحفظ."
            : "الأرقام تقديرية، والحساب النهائي يتم عند الحفظ."}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              جاري الحفظ...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {status === "posted" ? "حفظ وترحيل" : "حفظ كمسودة"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
}
