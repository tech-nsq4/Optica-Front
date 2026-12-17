import { Calendar, Building, FileText, Package } from "lucide-react";
import type { PurchaseInvoice } from "@/admin/services/purchases.service";
import { formatDate } from "../../helpers/format";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function PurchaseInfoCard({ purchase }: { purchase: PurchaseInvoice }) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4">تفاصيل الفاتورة</h3>

      <div className="flex flex-col gap-4">
        {/* Supplier */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
            <Package className="h-4 w-4 text-slate-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-500 mb-0.5">المورد</p>
            <p className="text-sm font-semibold text-slate-700">
              {purchase.supplier?.name ?? "—"}
            </p>
            {purchase.supplier?.phone && (
              <p className="text-xs text-slate-400 font-mono" dir="ltr">
                {purchase.supplier.phone}
              </p>
            )}
          </div>
        </div>

        {/* Branch */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
            <Building className="h-4 w-4 text-slate-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-500 mb-0.5">الفرع</p>
            <p className="text-sm font-semibold text-slate-700">
              {purchase.branch?.name ?? "—"}
            </p>
            {purchase.branch?.code && (
              <p className="text-xs text-slate-400">كود: {purchase.branch.code}</p>
            )}
          </div>
        </div>

        {/* Dates */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
            <Calendar className="h-4 w-4 text-slate-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-500 mb-0.5">التواريخ</p>
            <p className="text-sm font-semibold text-slate-700">
              {formatDate(purchase.invoice_date, "long")}
            </p>
            {purchase.due_date && (
              <p className="text-xs text-slate-400">
                استحقاق: {formatDate(purchase.due_date, "long")}
              </p>
            )}
          </div>
        </div>

        {/* Supplier Invoice No */}
        {purchase.supplier_invoice_no && (
          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
              <FileText className="h-4 w-4 text-slate-500" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 mb-0.5">رقم فاتورة المورد</p>
              <p className="text-sm font-semibold text-slate-700 font-mono">
                {purchase.supplier_invoice_no}
              </p>
            </div>
          </div>
        )}

        {/* Price Mode */}
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
            <FileText className="h-4 w-4 text-slate-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-500 mb-0.5">نوع السعر</p>
            <p className="text-sm font-semibold text-slate-700">
              {purchase.price_mode === "exclusive"
                ? "غير شامل الضريبة"
                : "شامل الضريبة"}
            </p>
          </div>
        </div>

        {/* Note */}
        {purchase.note && (
          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500 mb-1">ملاحظات</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              {purchase.note}
            </p>
          </div>
        )}

        {/* Posted At */}
        {purchase.posted_at && (
          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500 mb-1">تاريخ الترحيل</p>
            <p className="text-sm font-semibold text-indigo-600">
              {formatDate(purchase.posted_at, "long")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
