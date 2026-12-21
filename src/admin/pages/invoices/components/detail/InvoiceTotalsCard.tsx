import { cn } from "@/shared/lib/utils";
import type { Invoice } from "@/admin/services/invoices.service";
import { formatAmount } from "../../helpers";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function InfoRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: React.ReactNode;
  bold?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-slate-50 last:border-0">
      <div
        className={cn(
          "text-sm text-right",
          bold ? "font-bold text-slate-800" : "text-slate-600"
        )}
      >
        {value}
      </div>
      <span className="shrink-0 text-xs text-slate-400">{label}</span>
    </div>
  );
}

export function InvoiceTotalsCard({ invoice }: { invoice: Invoice }) {
  const currency = invoice.currency;
  const isReturn = invoice.type === "return";

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">
        ملخص الفاتورة
      </h3>
      <div className="space-y-0 divide-y divide-slate-50">
        <InfoRow
          label="الإجمالي قبل الخصم"
          value={formatAmount(invoice.gross, currency)}
        />
        {invoice.discount > 0 && (
          <InfoRow
            label="الخصم"
            value={`−${formatAmount(invoice.discount, currency)}`}
          />
        )}
        <InfoRow
          label="الصافي الخاضع للضريبة"
          value={formatAmount(invoice.taxable, currency)}
        />
        <InfoRow
          label="ضريبة القيمة المضافة 15%"
          value={formatAmount(invoice.vat, currency)}
        />
        {invoice.insurance_share > 0 && (
          <InfoRow
            label="حصة التأمين"
            value={formatAmount(invoice.insurance_share, currency)}
          />
        )}
        <div className="flex items-center justify-between pt-3">
          <span
            className={cn(
              "text-xl font-extrabold",
              isReturn ? "text-rose-600" : "text-slate-800"
            )}
          >
            {isReturn ? "−" : ""}
            {formatAmount(invoice.total, currency)}
          </span>
          <span className="text-sm font-bold text-slate-500">
            الإجمالي شامل الضريبة
          </span>
        </div>
        {invoice.balance_due > 0 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-base font-bold text-amber-600">
              {formatAmount(invoice.balance_due, currency)}
            </span>
            <span className="text-xs text-slate-500">المتبقي</span>
          </div>
        )}
      </div>
    </div>
  );
}
