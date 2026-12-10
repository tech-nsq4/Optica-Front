export type ClaimStatus = "مسودة" | "مُرسَلة" | "موافق عليها" | "مرفوضة" | "مدفوعة";
export type ClaimType = "مطالبة" | "موافقة مسبقة";

export interface Claim {
  id: string;
  invoice: string;
  customer: string;
  company: string;
  type: ClaimType;
  amount: number;
  status: ClaimStatus;
  rejectionReason?: string;
  reference?: string;
  updatedAt: string;
}

export const STATUS_TABS = [
  "الكل",
  "مسودة",
  "مُرسَلة",
  "موافق عليها",
  "مرفوضة",
  "مدفوعة",
] as const;

export type StatusTab = (typeof STATUS_TABS)[number];

export const STATUS_CONFIG: Record<
  ClaimStatus,
  { color: string; dot: string }
> = {
  مسودة: { color: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
  مُرسَلة: { color: "bg-indigo-50 text-indigo-600", dot: "bg-indigo-400" },
  "موافق عليها": {
    color: "bg-emerald-50 text-emerald-600",
    dot: "bg-emerald-400",
  },
  مرفوضة: { color: "bg-red-50 text-red-600", dot: "bg-red-400" },
  مدفوعة: { color: "bg-teal-50 text-teal-600", dot: "bg-teal-400" },
};

// Mock data - replace with API call later
export const MOCK_CLAIMS: Claim[] = [
  {
    id: "CLM-2216",
    invoice: "INV-B1-000232",
    customer: "سارة العتيبي",
    company: "بوبا العربية",
    type: "مطالبة",
    amount: 800,
    status: "مسودة",
    updatedAt: "اليوم 12:41",
  },
  {
    id: "CLM-2215",
    invoice: "INV-B1-000221",
    customer: "فهد المطيري",
    company: "بوبا العربية",
    type: "موافقة مسبقة",
    amount: 600,
    status: "مُرسَلة",
    updatedAt: "أمس",
  },
  {
    id: "CLM-2214",
    invoice: "INV-B1-000218",
    customer: "لمى الحربي",
    company: "التعاونية",
    type: "مطالبة",
    amount: 400,
    status: "موافق عليها",
    reference: "TAW-AP-55102",
    updatedAt: "30 أكتوبر",
  },
  {
    id: "CLM-2207",
    invoice: "INV-B2-000171",
    customer: "عبدالله الدوسري",
    company: "ميدغلف",
    type: "مطالبة",
    amount: 350,
    status: "مرفوضة",
    rejectionReason: "انتهت الوثيقة قبل تاريخ الخدمة",
    updatedAt: "23 أكتوبر",
  },
  {
    id: "CLM-2198",
    invoice: "INV-B1-000154",
    customer: "نورة الشهري",
    company: "الراجحي تكافل",
    type: "مطالبة",
    amount: 1200,
    status: "مدفوعة",
    reference: "RJH-PAY-9821",
    updatedAt: "15 أكتوبر",
  },
  {
    id: "CLM-2191",
    invoice: "INV-B1-000148",
    customer: "محمد القحطاني",
    company: "التعاونية",
    type: "موافقة مسبقة",
    amount: 500,
    status: "مسودة",
    updatedAt: "10 أكتوبر",
  },
];
