import type {
  LabOrder,
  LabOrderFormSnapshot,
  SalePayment,
} from "@/admin/services/pos.service";
import type { PayKey } from "./constants";
import { PAY_METHODS } from "./constants";
import { toHalalas, toApiMethod, metaOf, toNumOrNull } from "./utils";

export function buildPayments(
  split: boolean,
  method: PayKey,
  splitAmts: Record<PayKey, string>,
  reference: string,
  customerPays: number
): SalePayment[] {
  const mk = (k: PayKey, amount: number): SalePayment => ({
    method: toApiMethod(k),
    amount,
    ...(k !== "cash" && reference ? { reference } : {}),
    ...(metaOf(k) ? { meta: metaOf(k) } : {}),
  });

  if (split) {
    return PAY_METHODS.filter(m => toHalalas(splitAmts[m.key]) > 0).map(m =>
      mk(m.key, toHalalas(splitAmts[m.key]))
    );
  } else {
    return customerPays > 0 ? [mk(method, customerPays)] : [];
  }
}

/**
 * يبني حمولة order للـ POST /sales من قيم الفورم.
 * الحقول الاختيارية تبعت null لو المستخدم ما اختارهاش،
 * و coating_ids الفاضية ما تتبعتش أصلًا.
 */
export function buildLabOrder(
  snapshot: LabOrderFormSnapshot
): LabOrder | null {
  if (!snapshot.made_to_order || !snapshot.lab_id || !snapshot.due_at) return null;

  return {
    lab_id: snapshot.lab_id,
    due_at: snapshot.due_at,
    deposit_pct: snapshot.deposit_pct,
    prescription_id: snapshot.prescription_id,
    lens_type_id: snapshot.lens_type_id ?? null,
    ...(snapshot.coating_ids.length > 0 ? { coating_ids: snapshot.coating_ids } : {}),
    tint: snapshot.tint.trim() || null,
    pd_right: toNumOrNull(snapshot.pd_right),
    pd_left: toNumOrNull(snapshot.pd_left),
    seg_height_right: toNumOrNull(snapshot.seg_height_right),
    seg_height_left: toNumOrNull(snapshot.seg_height_left),
    frame_source: snapshot.frame_source,
    lab_note: snapshot.lab_note.trim() || null,
  };
}

/** الحالة الافتراضية لفورم طلب التصنيع (تصلح أيضًا للسلال المعلّقة) */
export function emptyLabOrderSnapshot(): LabOrderFormSnapshot {
  return {
    made_to_order: false,
    prescription_id: null,
    lab_id: null,
    due_at: "",
    deposit_pct: 50,
    lens_type_id: null,
    coating_ids: [],
    tint: "",
    pd_right: "",
    pd_left: "",
    seg_height_right: "",
    seg_height_left: "",
    frame_source: "store",
    lab_note: "",
  };
}
