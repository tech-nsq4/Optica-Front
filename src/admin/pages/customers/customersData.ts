export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Types ────────────────────────────────────────────────────────────────────

export type InsuranceCo = "بويا العربية" | "التعاونية" | "ميدغلف" | "تأمين الراجحي" | "بدون";
export type CustomerTier = "VIP" | "A" | "B" | "عادي";
export type Gender = "ذكر" | "أنثى";
export type ContactChannel = "واتساب" | "SMS" | "بريد إلكتروني";
export type InsuranceStatus = "ساري" | "منتهية" | "لا يوجد";

export interface InsurancePolicy {
  company: InsuranceCo;
  policyNo: string;
  memberNo: string;
  tier: CustomerTier;
  ceiling: number;
  usedThisYear: number;
  expiryDate: string;
  status: InsuranceStatus;
}

export interface RxRecord {
  id: string;
  date: string;
  doctor: string;
  branch: string;
  odSph: string;
  odCyl: string;
  odAxis: string;
  osSph: string;
  osCyl: string;
  osAxis: string;
  add: string;
  pd: string;
  va: string;
  prism: string;
  note?: string;
}

export interface Customer {
  id: string;
  name: string;
  initials: string;
  phone: string;
  idNumber?: string;
  dob?: string;
  gender?: Gender;
  contactChannel: ContactChannel;
  isB2B: boolean;
  taxNumber?: string;
  crNumber?: string;
  address?: string;
  branch: string;
  createdAt: string;
  visits: number;
  totalPurchases: number;
  lastExamDate?: string;
  nextExamDate?: string;
  nextExamLate?: number;
  insurance?: InsurancePolicy;
  consentExam: boolean;
  consentMarketing: boolean;
  rx: RxRecord[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const INSURANCE_COMPANIES: InsuranceCo[] = [
  "بويا العربية",
  "التعاونية",
  "ميدغلف",
  "تأمين الراجحي",
  "بدون",
];

export const BRANCHES = ["كل الفروع", "العليا", "التحلية", "الخبر"];
