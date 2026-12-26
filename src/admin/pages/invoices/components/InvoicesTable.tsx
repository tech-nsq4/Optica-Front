import { ChevronLeft, ReceiptText } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { InvoiceListItem } from "@/admin/services/invoices.service";
import { PaymentBadge, ZatcaBadge, TypeBadge } from "./InvoiceBadges";
import { formatAmount, formatDate, formatTime } from "../helpers";

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-50">
      {[8, 5, 7, 6, 5, 5, 4, 5].map((w, i) => (
        <td key={i} className="px-4 py-4">
          <div
            className={cn(
              "h-3.5 rounded-full bg-slate-100 animate-pulse",
              `w-${w * 4}`
            )}
          />
        </td>
      ))}
    </tr>
  );
}

function InvoiceRow({
  invoice,
  onClick,
}: {
  invoice: InvoiceListItem;
  onClick: () => void;
}) {
  const isReturn = invoice.type === "return";

  return (
    <tr
      onClick={onClick}
      className="border-b border-slate-50 hover:bg-slate-50/70 cursor-pointer transition-colors group"
    >
      {/* Number */}
      <td className="px-4 py-3.5 text-right">
        <div className="flex flex-col gap-0.5">
          <span
            className={cn(
              "text-sm font-bold",
              isReturn ? "text-rose-600" : "text-indigo-600"
            )}
          >
            {invoice.number}
          </span>
          <span className="text-[11px] text-slate-400">
            {formatDate(invoice.issued_at)} · {formatTime(invoice.issued_at)}
          </span>
        </div>
      </td>

      {/* Branch */}
      <td className="px-4 py-3.5 text-right">
        <span className="text-sm text-slate-600">{invoice.branch.name}</span>
      </td>

      {/* Customer */}
      <td className="px-4 py-3.5 text-right">
        <span className="text-sm text-slate-700">
          {invoice.customer?.name ?? "عميل نقدي"}
        </span>
      </td>

      {/* Type */}
      <td className="px-4 py-3.5">
        <TypeBadge type={invoice.type} subtype={invoice.subtype} />
      </td>

      {/* Taxable */}
      <td className="px-4 py-3.5 text-right font-mono">
        <span className="text-sm text-slate-600">
          {formatAmount(invoice.taxable, invoice.currency)}
        </span>
      </td>

      {/* VAT */}
      <td className="px-4 py-3.5 text-right font-mono">
        <span className="text-sm text-slate-500">
          {formatAmount(invoice.vat, invoice.currency)}
        </span>
      </td>

      {/* Total */}
      <td className="px-4 py-3.5 text-right font-mono">
        <span
          className={cn(
            "text-sm font-bold",
            isReturn ? "text-rose-600" : "text-slate-800"
          )}
        >
          {isReturn ? "−" : ""}
          {formatAmount(invoice.total, invoice.currency)}
        </span>
      </td>

      {/* Payment status */}
      <td className="px-4 py-3.5">
        <PaymentBadge status={invoice.payment_status} />
      </td>

      {/* Zatca */}
      <td className="px-4 py-3.5">
        <ZatcaBadge status={invoice.zatca_status} />
      </td>

      {/* Arrow */}
      <td className="px-3 py-3.5">
        <ChevronLeft className="h-4 w-4 text-slate-300 group-hover:text-indigo-400 transition" />
      </td>
    </tr>
  );
}

export function InvoicesTable({
  invoices,
  isLoading,
  totals,
  meta,
  onRowClick,
}: {
  invoices: InvoiceListItem[];
  isLoading: boolean;
  totals?: {
    total: number;
    vat: number;
    taxable: number;
  };
  meta?: {
    total: number;
    current_page: number;
    last_page: number;
  };
  onRowClick: (id: number) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Page totals bar */}
      {totals && (
        <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2 border-b border-slate-100 bg-white px-5 py-3.5 text-xs text-slate-500 sm:px-6">
          <span>
            إجمالي الصفحة:
            <span className="mr-1 font-bold text-slate-800">
              {formatAmount(totals.total)}
            </span>
          </span>
          <span>
            ضريبة:
            <span className="mr-1 font-semibold text-slate-700">
              {formatAmount(totals.vat)}
            </span>
          </span>
          <span>
            صافي خاضع:
            <span className="mr-1 font-semibold text-slate-700">
              {formatAmount(totals.taxable)}
            </span>
          </span>
          {meta && <span className="text-slate-400">{meta.total} مستند</span>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-right min-w-[900px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              {[
                "الرقم / التاريخ",
                "الفرع",
                "العميل",
                "النوع",
                "الصافي",
                "الضريبة",
                "الإجمالي",
                "الدفع",
                "زاتكا",
                "",
              ].map((h, i) => (
                <th
                  key={i}
                  className="whitespace-nowrap px-4 py-3.5 text-right text-xs font-semibold text-slate-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-3 text-slate-300">
                    <ReceiptText className="h-12 w-12" />
                    <p className="text-sm font-medium">لا توجد فواتير</p>
                  </div>
                </td>
              </tr>
            ) : (
              invoices.map(inv => (
                <InvoiceRow
                  key={inv.id}
                  invoice={inv}
                  onClick={() => onRowClick(inv.id)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
