export interface Plan {
  key: string;
  name: string;
  price: string;
  pricing: string;
  subscribers: string;
  maxBranches: string;
  maxUsers: string;
  messages: string;
  features: Record<string, boolean>;
}

export const features = [
  { key: "sales",       label: "البيع والعملاء" },
  { key: "recipes",     label: "الوصفات" },
  { key: "zatka",       label: "زاتكا" },
  { key: "whatsapp",    label: "واتساب" },
  { key: "lab",         label: "طلبات المعمل" },
  { key: "insurance",   label: "التأمين" },
  { key: "calendar",    label: "المواعيد" },
  { key: "transfers",   label: "التحويلات" },
  { key: "roles",       label: "الأدوار المخصصة" },
  { key: "naqeesApi",   label: "ربط نفيس" },
  { key: "api",         label: "API" },
  { key: "accounting",  label: "ربط المحاسبة" },
];

export const plans: Plan[] = [
  {
    key: "starter",
    name: "أساسية",
    price: "249",
    pricing: "للمحل",
    subscribers: "تجربة 2 + 2",
    maxBranches: "1",
    maxUsers: "3",
    messages: "200",
    features: { sales: true, recipes: true, zatka: true, whatsapp: false, lab: false, insurance: false, calendar: false, transfers: false, roles: false, naqeesApi: false, api: false, accounting: false },
  },
  {
    key: "professional",
    name: "احترافية",
    price: "299",
    pricing: "/ فرع",
    subscribers: "3",
    maxBranches: "5",
    maxUsers: "10",
    messages: "1,000",
    features: { sales: true, recipes: true, zatka: true, whatsapp: true, lab: true, insurance: true, calendar: true, transfers: true, roles: true, naqeesApi: false, api: false, accounting: false },
  },
  {
    key: "enterprise",
    name: "مؤسسات",
    price: "حسب العقد",
    pricing: "",
    subscribers: "1",
    maxBranches: "بلا حد",
    maxUsers: "بلا حد",
    messages: "5,000",
    features: { sales: true, recipes: true, zatka: true, whatsapp: true, lab: true, insurance: true, calendar: true, transfers: true, roles: true, naqeesApi: true, api: true, accounting: true },
  },
];

export const globalSettings = {
  trialDays: "14",
  annualDiscount: "17",
  graceDays: "14",
};
