import { Link } from "react-router-dom";
import { ChevronLeft, Printer, Send, RotateCcw } from "lucide-react";
import { PaymentBadge, ZatcaBadge } from "../InvoiceBadges";
import type { Invoice } from "@/admin/services/invoices.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function InvoiceDetailHeader({ invoice }: { invoice: Invoice }) {
  const isReturn = invoice.type === "return";

  return (
    <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
        <Link
          to="/admin/invoices"
          className="hover:text-indigo-500 transition cursor-pointer"
        >
          الفواتير
        </Link>
        <ChevronLeft className="h-3 w-3" />
        <span className="font-semibold text-slate-600">تفاصيل المستند</span>
      </div>

      <div className="flex items-start justify-between gap-4">
        {/* Left: title + badges */}
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-800 mb-2 font-mono">
            {invoice.number}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <PaymentBadge status={invoice.payment_status} />
            <ZatcaBadge status={invoice.zatca_status} />
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {!isReturn && (
            <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              <RotateCcw className="h-4 w-4 text-slate-400" />
              إرجاع
            </button>
          )}
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            <Send className="h-4 w-4 text-slate-400" />
            إرسال
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer">
            <Printer className="h-4 w-4" />
            طباعة
          </button>
        </div>
      </div>
    </div>
  );
}
