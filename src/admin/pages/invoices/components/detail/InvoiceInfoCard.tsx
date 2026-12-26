import { cn } from "@/shared/lib/utils";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { Invoice } from "@/admin/services/invoices.service";
import { formatDateTime } from "../../helpers";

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

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function InvoiceInfoCard({ invoice }: { invoice: Invoice }) {
  const isReturn = invoice.type === "return";
  const canViewCommission = useHasPermission("reports.profit");

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">
        بيانات المستند
      </h3>
      <div className="divide-y divide-slate-50">
        <InfoRow
          label="رقم الفاتورة"
          value={
            <span className="font-mono font-bold text-indigo-600">
              {invoice.number}
            </span>
          }
        />
        <InfoRow
          label="النوع"
          value={
            <span
              className={cn(
                "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                isReturn
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : invoice.subtype === "standard"
                    ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                    : "border-slate-200 bg-slate-50 text-slate-600"
              )}
            >
              {isReturn
                ? "إشعار دائن"
                : invoice.subtype === "standard"
                  ? "فاتورة ضريبية"
                  : "فاتورة مبسطة"}
            </span>
          }
        />
        <InfoRow label="تاريخ الإصدار" value={formatDateTime(invoice.issued_at)} />
        <InfoRow label="الفرع" value={invoice.branch.name} />
        <InfoRow label="الكاشير" value={invoice.cashier?.name ?? "—"} />
        <InfoRow label="البائع" value={invoice.salesperson?.name ?? "—"} />
        {canViewCommission && invoice.commission_amount != null && (
          <InfoRow
            label="العمولة"
            value={<span dir="ltr">{(invoice.commission_amount / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س</span>}
          />
        )}
        {invoice.customer && (
          <InfoRow label="العميل" value={invoice.customer.name} />
        )}
      </div>
    </div>
  );
}
