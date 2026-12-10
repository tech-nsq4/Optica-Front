export interface Store {
  id: number;
  name: string;
  slug: string;
  city: string;
  owner: string;
  phone: string;
  plan: string;
  branches: number;
  users: number;
  invoices: number;
  monthly: number;
  zatka: string;
  zatkaOk: boolean;
  status: "active" | "trial" | "overdue" | "suspended";
}

export const stores: Store[] = [
  {
    id: 1,
    name: "عيون الخليج",
    slug: "uyoon",
    city: "جدة",
    owner: "ماجد الزهراني",
    phone: "0555100200",
    plan: "مؤسسات",
    branches: 9,
    users: 31,
    invoices: 6410,
    monthly: 2790,
    zatka: "8/9",
    zatkaOk: false,
    status: "active",
  },
  {
    id: 2,
    name: "بصريات الأفق",
    slug: "alofuq",
    city: "الرياض",
    owner: "نايف الحربي",
    phone: "0504411773",
    plan: "احترافية",
    branches: 4,
    users: 11,
    invoices: 2118,
    monthly: 1196,
    zatka: "4/4",
    zatkaOk: true,
    status: "active",
  },
  {
    id: 3,
    name: "نظارات النخبة",
    slug: "alnukhba",
    city: "الرياض",
    owner: "عبدالرحمن السالم",
    phone: "0505551212",
    plan: "احترافية",
    branches: 3,
    users: 8,
    invoices: 1412,
    monthly: 897,
    zatka: "2/3",
    zatkaOk: false,
    status: "active",
  },
  {
    id: 4,
    name: "نظارات رؤية",
    slug: "roya",
    city: "المدينة",
    owner: "سلمان العوقي",
    phone: "0563300114",
    plan: "احترافية",
    branches: 2,
    users: 5,
    invoices: 640,
    monthly: 598,
    zatka: "2/2",
    zatkaOk: true,
    status: "active",
  },
  {
    id: 5,
    name: "لمسة نظر",
    slug: "lamsa",
    city: "تبوك",
    owner: "عبير البلوي",
    phone: "0598840021",
    plan: "أساسية",
    branches: 1,
    users: 2,
    invoices: 210,
    monthly: 249,
    zatka: "1/1",
    zatkaOk: true,
    status: "overdue",
  },
  {
    id: 6,
    name: "مركز صفاء البصري",
    slug: "safaa",
    city: "أبها",
    owner: "د. منا عسيري",
    phone: "0501234567",
    plan: "احترافية",
    branches: 1,
    users: 3,
    invoices: 33,
    monthly: 0,
    zatka: "0/1",
    zatkaOk: false,
    status: "trial",
  },
  {
    id: 7,
    name: "نظارات الصفوة",
    slug: "safwa",
    city: "الطائف",
    owner: "أحمد الغامدي",
    phone: "0502345678",
    plan: "أساسية",
    branches: 1,
    users: 2,
    invoices: 15,
    monthly: 0,
    zatka: "0/1",
    zatkaOk: false,
    status: "trial",
  },
  {
    id: 8,
    name: "بصريات الفارس",
    slug: "alfares",
    city: "مكة",
    owner: "محمد القحطاني",
    phone: "0503456789",
    plan: "موقوفة",
    branches: 2,
    users: 0,
    invoices: 0,
    monthly: 0,
    zatka: "2/2",
    zatkaOk: true,
    status: "suspended",
  },
];

export const statusConfig = {
  active: { label: "نشط", color: "bg-emerald-50 text-emerald-600" },
  trial: { label: "تجربة", color: "bg-indigo-50 text-indigo-600" },
  overdue: { label: "متأخر 9 أيام", color: "bg-red-50 text-red-500" },
  suspended: { label: "موقوف", color: "bg-slate-100 text-slate-500" },
};
