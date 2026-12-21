export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExamStatus = "نهائية" | "مسودة";
export type ExamType = "بعيد" | "قراءة" | "متعدد البؤر" | "عدسات لاصقة";
export type AfterExam = "إكمال" | "لم تشترِ" | string;

export interface RxEntry {
  sph: string;
  cyl: string;
  axis: string;
  add?: string;
  prism?: string;
  base?: string;
  va?: string;
}

export interface EyeExam {
  id: string;
  customerId: string;
  customer: string;
  phone: string;
  date: string;
  time: string;
  doctorId: string;
  doctor: string;
  branch: string;
  type: ExamType;
  status: ExamStatus;
  od: RxEntry;
  os: RxEntry;
  pd: string;
  pdNear?: string;
  pdMono?: string;
  notes?: string;
  afterExam?: AfterExam;
}

export interface Doctor {
  id: string;
  name: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const EXAM_TYPES: ExamType[] = [
  "بعيد",
  "قراءة",
  "متعدد البؤر",
  "عدسات لاصقة",
];
