export interface Invoice {
  id: string;
  store: string;
  period: string;
  beforeTax: string;
  total: string;
  method: string;
  status: "مدفوعة" | "فشل الخصم" | "انتظار";
  statusColor: string;
}

export interface FailedPayment {
  store: string;
  amount: string;
  reason: string;
  attempts: string;
  status: string;
  statusColor: string;
  actions: string[];
}

export interface Coupon {
  code: string;
  discount: string;
  validity: string;
  usage: string;
}

export const stats = [
  { label: "محصّل نوفمبر",       value: "4,584",  sub: "من 6,590 مستحق",   color: "text-slate-800" },
  { label: "بانتظار التجديد",    value: "1,719",  sub: "محلان · خلال 30 يوماً", color: "text-slate-800" },
  { label: "مدفوعات فاشلة",      value: "2",      sub: "",                  color: "text-red-500" },
  { label: "أرصدة وخصومات ممنوحة", value: "150",  sub: "",                  color: "text-slate-800" },
];

export const invoices: Invoice[] = [
  { id: "SUB-2026-11-0001", store: "عيون الخليج",   period: "نوفمبر", beforeTax: "2,790.00", total: "3,208.50", method: "تحويل · عقد سنوي",    status: "مدفوعة",    statusColor: "bg-emerald-50 text-emerald-600" },
  { id: "SUB-2026-11-0002", store: "بصريات الأفق",  period: "نوفمبر", beforeTax: "1,196.00", total: "1,375.40", method: "مدى ••••9012",          status: "مدفوعة",    statusColor: "bg-emerald-50 text-emerald-600" },
  { id: "SUB-2026-11-0005", store: "لمسة نظر",      period: "نوفمبر", beforeTax: "249.00",   total: "286.35",   method: "مدى ••••3381",          status: "فشل الخصم", statusColor: "bg-red-50 text-red-500" },
];

export const failedPayments: FailedPayment[] = [
  { store: "لمسة نظر",    amount: "286.35", reason: "رصيد غيركافي",       attempts: "من 2  4", status: "متأخر 9 أيام", statusColor: "bg-red-50 text-red-500",    actions: ["إعادة المحاولة", "رابط دفع"] },
  { store: "نظارات رؤية", amount: "687.70", reason: "انتهت صلاحية البطاقة", attempts: "من 1  4", status: "بانتظار",       statusColor: "bg-orange-50 text-orange-500", actions: ["طلب تحديث البطاقة"] },
];

export const coupons: Coupon[] = [
  { code: "OPTIC2026",   discount: "20% أول 3 أشهر", validity: "حق 31 ديسمبر", usage: "4 / 50" },
  { code: "EXPO-RIYADH", discount: "شهر مجاني",       validity: "حق 15 نوفمبر", usage: "2 / 20" },
];
