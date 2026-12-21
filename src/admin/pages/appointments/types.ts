export type ApptStatus =
  | "confirmed"
  | "done"
  | "absent"
  | "cancelled"
  | "in-progress";

export type ApptType =
  | "eye-exam"
  | "follow-up"
  | "contact"
  | "delivery"
  | "other";

export interface Appointment {
  id: string;
  customer: string;
  phone: string;
  date: string; 
  time: string; 
  duration: number;
  type: ApptType;
  doctorId: string;
  status: ApptStatus;
  notes?: string;
  isNew?: boolean;
  viewedAt?: string; // timestamp when admin viewed this appointment
}
