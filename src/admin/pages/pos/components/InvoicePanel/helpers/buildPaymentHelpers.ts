import type { SalePayment } from "@/admin/services/pos.service";
import type { PayKey } from "./constants";
import { PAY_METHODS } from "./constants";
import { toHalalas, toApiMethod, metaOf } from "./utils";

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

export function buildLabOrder(
  needsLab: boolean,
  labId: number | null,
  dueDate: string,
  depositPct: 25 | 50 | 75 | 100,
  lensType: string,
  coatings: string[],
  tint: string,
  pdR: string,
  pdL: string,
  segR: string,
  segL: string,
  frameSource: "shop" | "customer",
  labNote: string
) {
  if (!needsLab || !labId || !dueDate) return null;

  return {
    lab_id: labId,
    due_at: dueDate,
    deposit_pct: depositPct,
    lens_type: lensType,
    coatings: coatings.length > 0 ? coatings : undefined,
    tint: tint || null,
    pd_right: pdR || null,
    pd_left: pdL || null,
    seg_height_right: segR || null,
    seg_height_left: segL || null,
    frame_source: frameSource,
    notes: labNote || null,
  };
}
