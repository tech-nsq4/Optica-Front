import { cn } from "@/shared/lib/utils";
import { labelCls } from "./helpers/constants";
import type { InvoiceType } from "./helpers/constants";

interface Props {
  invoiceType: InvoiceType;
  setInvoiceType: (type: InvoiceType) => void;
}

export function InvoiceTypeSection({ invoiceType, setInvoiceType }: Props) {
  return (
    <div>
      <span className={labelCls}>نوع الفاتورة</span>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
        {([
          { k: "b2c" as const, l: "B2C · مبسطة" },
          { k: "b2b" as const, l: "B2B · ضريبية" },
        ]).map(o => (
          <button
            key={o.k}
            onClick={() => setInvoiceType(o.k)}
            className={cn(
              "rounded-md py-1.5 text-xs font-bold transition cursor-pointer",
              invoiceType === o.k
                ? "bg-white text-indigo-700 ring-1 ring-indigo-500"
                : "text-slate-500"
            )}
          >
            {o.l}
          </button>
        ))}
      </div>
      {invoiceType === "b2b" && (
        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-right text-[11px] leading-relaxed text-slate-500">
          الفاتورة الضريبية تتطلب عميلًا برقم ضريبي مسجّل، وتحتاج اعتماد فوري من زاتكا قبل
          التسليم.
        </p>
      )}
    </div>
  );
}
