import { useParams, Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useInvoice, useInvoiceCreditNotes } from "@/admin/hooks/useInvoices";
import { timeZoneForApiValue } from "@/shared/utils/date";
import {
  InvoiceDetailHeader,
  InvoiceInfoCard,
  InvoiceLinesTable,
  InvoicePaymentsCard,
  InvoiceTotalsCard,
} from "./components/detail";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useInvoice(Number(id));
  const creditNotesQuery = useInvoiceCreditNotes(Number(id));

  const invoice = data?.data.invoice;
  const creditNotes = creditNotesQuery.data?.data.invoices ?? [];

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="text-sm text-slate-500">تعذّر تحميل الفاتورة</p>
        <Link
          to="/invoices"
          className="text-indigo-500 text-sm hover:underline"
        >
          العودة للفواتير
        </Link>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <InvoiceDetailHeader invoice={invoice} />

      {/* Body grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-5 lg:col-span-1">
          <InvoiceTotalsCard invoice={invoice} />
          <InvoiceInfoCard invoice={invoice} />
          <InvoicePaymentsCard
            payments={invoice.payments}
            currency={invoice.currency}
          />

          {/* Credit notes */}
          {(creditNotes.length > 0 || creditNotesQuery.isLoading) && (
            <div
              className="rounded-2xl bg-white p-5"
              style={{ boxShadow: SHADOW }}
            >
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">
                إشعارات الدائن المرتبطة
              </h3>
              {creditNotesQuery.isLoading ? (
                <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
              ) : (
                <div className="flex flex-col gap-2">
                  {creditNotes.map(cn => (
                    <Link
                      key={cn.id}
                      to={`/invoices/${cn.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <span className="text-sm font-mono font-bold text-rose-600">
                        {cn.number}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(cn.issued_at).toLocaleDateString("ar-SA", {
                          timeZone: timeZoneForApiValue(cn.issued_at),
                        })}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <InvoiceLinesTable lines={invoice.lines} currency={invoice.currency} />
        </div>
      </div>
    </div>
  );
}
