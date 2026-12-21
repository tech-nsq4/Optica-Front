export type ClaimStatus = "مسودة" | "مُرسَلة" | "موافق عليها" | "مرفوضة" | "مدفوعة";
export type ClaimType = "مطالبة" | "موافقة مسبقة";

export interface Claim {
  id: string;
  apiId: number;
  apiStatus: string;
  isPartial: boolean;
  invoice: string;
  customer: string;
  company: string;
  type: ClaimType;
  amount: number;
  approvedAmount: number | null;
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