import { fmt } from "./helpers/utils";

interface Props {
  afterDiscount: number;
  discount: number;
  tax: number;
  taxRate: number;
  total: number;
  insurance: number;
  customerPays: number;
}

export function TotalsSection({
  afterDiscount,
  discount,
  tax,
  taxRate,
  total,
  insurance,
  customerPays,
}: Props) {
  return (
    <div className="space-y-1.5 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
      <div className="flex justify-between">
        <span>قبل الضريبة</span>
        <span>{fmt(afterDiscount)} ر.س</span>
      </div>
      <div className="flex justify-between">
        <span>الخصم</span>
        <span>{fmt(discount)} ر.س</span>
      </div>
      <div className="flex justify-between">
        <span>الضريبة ({Math.round(taxRate * 100)}%)</span>
        <span>{fmt(tax)} ر.س</span>
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-slate-800">
        <span className="text-base font-extrabold">الإجمالي</span>
        <span className="text-sm font-extrabold">{fmt(total)} ر.س</span>
      </div>
      <div className="flex justify-between">
        <span>حصة التأمين</span>
        <span>{fmt(insurance)} ر.س</span>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2 font-bold text-indigo-700">
        <span>المطلوب من العميل</span>
        <span>{fmt(customerPays)} ر.س</span>
      </div>
    </div>
  );
}
