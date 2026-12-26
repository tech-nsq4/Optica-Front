import { todayBusinessDateKey } from "@/shared/utils/date";
import type { RxRow } from "../components/RxGrid";

export function validateExamForm(
  customerId: number,
  examinerId: number,
  branchId: number,
  axisError: boolean,
  pdFar: string,
  pdNear: string,
  od: RxRow,
  os: RxRow,
  status: "draft" | "final",
  isFinalPrescription: boolean,
  amendReason: string,
  isCylAxisMismatch: (r: RxRow) => boolean
): string | null {
  if (!customerId || !examinerId || !branchId) {
    return "الرجاء اختيار العميل والأخصائي";
  }

  if (isFinalPrescription && !amendReason.trim()) {
    return "الرجاء كتابة سبب التعديل";
  }

  if (axisError) {
    return "قيمة الـ Axis يجب أن تكون بين 0 و 180";
  }

  let pdFarValue: number | null = null;
  let pdNearValue: number | null = null;

  if (pdFar.trim()) {
    pdFarValue = parseFloat(pdFar.trim());
    if (isNaN(pdFarValue)) {
      return "قيمة PD بعيد غير صحيحة";
    }
  }

  if (pdNear.trim()) {
    pdNearValue = parseFloat(pdNear.trim());
    if (isNaN(pdNearValue)) {
      return "قيمة PD قريب غير صحيحة";
    }
  }

  if (status === "final") {
    if (pdFarValue === null) {
      return "الرجاء إدخال قيمة PD";
    }
    if (isCylAxisMismatch(od) || isCylAxisMismatch(os)) {
      return "إذا تم إدخال Cyl يجب إدخال Axis (والعكس)";
    }
  }

  return null;
}

export function buildExamPayload(
  customerId: number,
  examinerId: number,
  branchId: number,
  examType: "distance" | "reading" | "both",
  examDate: string,
  od: RxRow,
  os: RxRow,
  pdFar: string,
  pdNear: string,
  notes: string,
  status: "draft" | "final",
  showNear: boolean,
  amendReason?: string
) {
  const pdFarValue = pdFar.trim() ? parseFloat(pdFar.trim()) : null;
  const pdNearValue = pdNear.trim() ? parseFloat(pdNear.trim()) : null;

  const payload: any = {
    customer_id: customerId,
    examiner_id: examinerId,
    branch_id: branchId,
    type: examType,
    examined_at: examDate || todayBusinessDateKey(),
    status,
    od_sph: od.sph ? parseFloat(od.sph) : null,
    od_cyl: od.cyl ? parseFloat(od.cyl) : null,
    od_axis: od.axis ? parseInt(od.axis, 10) : null,
    od_add: od.add ? parseFloat(od.add) : null,
    os_sph: os.sph ? parseFloat(os.sph) : null,
    os_cyl: os.cyl ? parseFloat(os.cyl) : null,
    os_axis: os.axis ? parseInt(os.axis, 10) : null,
    os_add: os.add ? parseFloat(os.add) : null,
    pd_far: pdFarValue,
    pd_near: showNear ? pdNearValue : null,
    notes: notes || null,
  };

  if (amendReason) {
    payload.amend_reason = amendReason;
  }

  return payload;
}
