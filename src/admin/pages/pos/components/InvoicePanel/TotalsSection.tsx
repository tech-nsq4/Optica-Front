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

const Row = ({ label, value }: { label: string; value: number }) => (
  <div className="flex items-center justify-between">
    <span>{label}</span>
    <span className="font-semibold text-slate-700">{fmt(value)} ر.س</span>
  </div>
);

export function TotalsSection({ afterDiscount, discount, tax, taxRate, total, insurance, customerPays }: Props) {
  return (
    <div className="space-y-2 rounded-2xl bg-white p-3.5 text-xs text-slate-500 shadow-[0_1px_2px_rgba(15,23,42,.06),0_8px_24px_-10px_rgba(15,23,42,.16)]">
      <Row label="قبل الضريبة" value={afterDiscount} />
      <Row label="الخصم" value={discount} />
      <Row label={`الضريبة (${Math.round(taxRate * 100)}%)`} value={tax} />

      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-slate-900">
        <span className="text-sm font-extrabold">الإجمالي</span>
        <span className="text-sm font-extrabold">{fmt(total)} ر.س</span>
      </div>

      <Row label="حصة التأمين" value={insurance} />

      <div className="flex items-center justify-between rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-3 py-3 font-bold text-white shadow-[0_10px_22px_-10px_rgba(79,70,229,.7)]">
        <span>المطلوب من العميل</span>
        <span className="text-base font-extrabold">{fmt(customerPays)} ر.س</span>
      </div>
    </div>
  );
}