export const PAY_METHODS = [
  "مدى",
  "فيزا / ماستركارد",
  "نقد",
  "تحويل بنكي",
  "مقسّط",
];

export const PAY_METHODS_MAP: Record<string, string> = {
  "مدى": "mada",
  "فيزا / ماستركارد": "visa",
  "نقد": "cash",
  "تحويل بنكي": "bank_transfer",
  "مقسّط": "installment",
};
